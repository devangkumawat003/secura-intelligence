import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/shared/db/types";
import { createClient } from "@/shared/supabase/server";
import { cleanText, contentHash } from "../../rules/content-hash";
import { normalizeUrl } from "../../rules/url";
import { fetchAndCleanPage, FetchPageError } from "./fetch-page";
import { SNAPSHOT_BUCKET, snapshotPathFor } from "./queries";

/** The user's client (a person) or the service role (a feed): both call the same RPC (FR-AIC-3, FR-SRC-10). */
type Db = SupabaseClient<Database>;

type DbError = { code?: string; message: string; hint?: string };

/** Plain words for "this website is set to Never" (owner decision 6). */
export const WEBSITE_NEVER_MESSAGE = "This website is set to Never. Unblock it on the Blocked page to save pages from it.";

function dbMessage(error: DbError, fallback: string): string {
  if (error.hint === "website_never") return WEBSITE_NEVER_MESSAGE;
  if (error.code === "42501") return "You don't have permission to do this.";
  if (error.code === "P0001" || error.code === "P0002" || error.code === "22023") return error.message;
  return `${fallback}: ${error.message}`;
}

const isAlreadyExists = (error: { message: string; statusCode?: string | number }) =>
  String(error.statusCode ?? "") === "409" || /already exists|duplicate/i.test(error.message);

export type SaveWebSourceResult =
  | { ok: true; itemId: string; created: boolean; text: string; title: string | null }
  | { ok: false; message: string; urlError?: boolean };

/** Fetch → clean → upload snapshot → add_source_item (idempotent on URL + content hash). */
export async function saveWebSource(input: {
  url: string;
  tier: "primary" | "strong" | "weak";
  isPrimaryPublisher: boolean;
  /** A job passes the service-role client; a person's action leaves it out. */
  db?: Db;
}): Promise<SaveWebSourceResult> {
  let page;
  try {
    page = await fetchAndCleanPage(input.url);
  } catch (err) {
    if (err instanceof FetchPageError) return { ok: false, message: err.message, urlError: err.code === "invalid_url" };
    console.error("saveWebSource: fetch failed", err);
    return { ok: false, message: "The page could not be fetched. Try again, or check the address." };
  }

  const supabase = input.db ?? (await createClient());
  const path = snapshotPathFor(page.contentHash);
  const upload = await supabase.storage
    .from(SNAPSHOT_BUCKET)
    .upload(path, new Blob([page.text], { type: "text/plain;charset=utf-8" }), {
      contentType: "text/plain; charset=utf-8",
      upsert: false,
    });
  // Same content hash → same object already stored: that's fine (snapshots are immutable).
  if (upload.error && !isAlreadyExists(upload.error as { message: string; statusCode?: string })) {
    return { ok: false, message: `The page text could not be stored: ${upload.error.message}` };
  }

  const { data, error } = await supabase.rpc("add_source_item", {
    p_url: page.url,
    p_normalized_url: page.normalizedUrl,
    p_content_hash: page.contentHash,
    p_tier: input.tier,
    p_snapshot_path: path,
    p_title: page.title ?? undefined,
    p_publisher: page.publisher ?? undefined,
    p_publish_date: page.publishDate ?? undefined,
    p_language: page.language ?? undefined,
    p_is_primary_publisher: input.isPrimaryPublisher,
  });
  if (error) {
    // The refusal rolled back the block's hit count; count it in its own call.
    if (error.hint === "website_never") await supabase.rpc("count_refused_website", { p_url: page.url });
    return { ok: false, message: dbMessage(error, "The page could not be saved"), urlError: error.hint === "website_never" };
  }
  const row = data?.[0];
  if (!row) return { ok: false, message: "The page could not be saved (no row returned)." };
  return { ok: true, itemId: row.item_id, created: row.created, text: page.text, title: page.title ?? null };
}

/**
 * A page whose text was rendered from an API record (a TED notice) rather than
 * fetched from its address: stored and keyed exactly like a web page (its
 * public URL + the cleaned text's hash), so running the feed twice saves it
 * once and a later change makes a new version. Jobs only (service role).
 */
export async function saveRenderedWebSource(input: {
  db: Db;
  url: string;
  title: string;
  publisher: string | null;
  publishDate: string | null;
  language: string | null;
  text: string;
  tier: "primary" | "strong" | "weak";
  isPrimaryPublisher: boolean;
}): Promise<SaveWebSourceResult> {
  const text = cleanText(input.text);
  if (!text) return { ok: false, message: "There is no text to save." };
  const hash = contentHash(text);
  const path = snapshotPathFor(hash);
  const upload = await input.db.storage
    .from(SNAPSHOT_BUCKET)
    .upload(path, new Blob([text], { type: "text/plain;charset=utf-8" }), { contentType: "text/plain; charset=utf-8", upsert: false });
  if (upload.error && !isAlreadyExists(upload.error as { message: string; statusCode?: string })) {
    return { ok: false, message: `The page text could not be stored: ${upload.error.message}` };
  }
  const { data, error } = await input.db.rpc("add_source_item", {
    p_url: input.url,
    p_normalized_url: normalizeUrl(input.url),
    p_content_hash: hash,
    p_tier: input.tier,
    p_snapshot_path: path,
    p_title: input.title,
    p_publisher: input.publisher ?? undefined,
    p_publish_date: input.publishDate ?? undefined,
    p_language: input.language ?? undefined,
    p_is_primary_publisher: input.isPrimaryPublisher,
  });
  if (error) {
    if (error.hint === "website_never") await input.db.rpc("count_refused_website", { p_url: input.url });
    return { ok: false, message: dbMessage(error, "The page could not be saved"), urlError: error.hint === "website_never" };
  }
  const row = data?.[0];
  if (!row) return { ok: false, message: "The page could not be saved (no row returned)." };
  return { ok: true, itemId: row.item_id, created: row.created, text, title: input.title };
}
