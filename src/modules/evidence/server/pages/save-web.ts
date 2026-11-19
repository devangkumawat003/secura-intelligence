import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/shared/db/types";
import { plainErrorText, plainRpcError } from "@/shared/db-errors";
import { createClient } from "@/shared/supabase/server";
import { decodeScrambledLines } from "@/shared/scrambled-text";
import { cleanText, contentHash } from "../../rules/content-hash";
import { findMarkdownMedia, isVideoPageUrl, type MediaCandidate } from "../../rules/media";
import { statedPageDate } from "../../rules/page-date";
import { normalizeUrl } from "../../rules/url";
import { loadMediaParams, mediaStepOn, recordPageMedia } from "../media/page-media";
import { saveVideoSource } from "../media/save-media";
import { readVideo } from "../media/video";
import { fetchAndCleanPage, FetchPageError } from "./fetch-page";
import { SNAPSHOT_BUCKET, snapshotPathFor } from "./queries";

/** The user's client (a person) or the service role (a feed): both call the same RPC (FR-AIC-3, FR-SRC-10). */
type Db = SupabaseClient<Database>;

type DbError = { code?: string; message: string; hint?: string };

/** Plain words for "this website is set to Never" (owner decision 6). */
export const WEBSITE_NEVER_MESSAGE = "This website is set to Never. Unblock it on the Blocked page to save pages from it.";

function dbMessage(error: DbError, fallback: string): string {
  if (error.hint === "website_never") return WEBSITE_NEVER_MESSAGE;
  return plainRpcError(error, fallback);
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
  // A YouTube or Vimeo address is saved as a video, its captions as its words (S-local-53). Only while image and
  // video reading is on; any failure falls through to the normal page save below.
  if (isVideoPageUrl(input.url)) {
    const video = await saveVideoPage(input.db ?? (await createClient()), input);
    if (video) return video;
  }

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
    return { ok: false, message: plainErrorText(upload.error.message, "The page text could not be stored. Try again.") };
  }

  const { data, error } = await supabase.rpc("add_source_item", {
    p_url: page.url,
    p_normalized_url: page.normalizedUrl,
    p_content_hash: page.contentHash,
    p_tier: input.tier,
    p_snapshot_path: path,
    p_title: page.title ?? undefined,
    p_publisher: page.publisher ?? undefined,
    // S-local-100: a site that states its date only in the text (TED notices, gov.pl articles) gets it from there.
    p_publish_date: page.publishDate ?? statedPageDate(page.url, page.text)?.date ?? undefined,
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
  // Images and videos on a new page wait for the media step (S-local-53); quiet, never fails the save.
  if (row.created) await recordPageMedia(supabase, row.item_id, page.media);
  return { ok: true, itemId: row.item_id, created: row.created, text: page.text, title: page.title ?? null };
}

/** A video page saved as a `video` item, or null (reading off, or the video could not be read: save it as a page). */
async function saveVideoPage(db: Db, input: { url: string; tier: "primary" | "strong" | "weak"; isPrimaryPublisher: boolean }): Promise<SaveWebSourceResult | null> {
  try {
    if (!(await mediaStepOn(db))) return null;
    const params = await loadMediaParams(db);
    if (!params.readVideoPages) return null;
    const read = await readVideo(input.url, { language: null, limits: { maxSeconds: params.maxVideoSeconds, maxBytes: params.maxVideoBytes }, frames: 0, timeoutMs: params.videoTimeoutSeconds * 1000 });
    if (!read.ok) return null;
    const saved = await saveVideoSource({ db, video: read.video, tier: input.tier, isPrimaryPublisher: input.isPrimaryPublisher });
    if (!saved.ok) return null;
    // Its key frames (and thumbnail) are read by the media step before the page reader reads the transcript.
    if (saved.created) await recordPageMedia(db, saved.itemId, findMarkdownMedia("", read.video.url));
    return { ok: true, itemId: saved.itemId, created: saved.created, text: saved.text, title: read.video.info.title ?? null };
  } catch (err) {
    console.warn("saveVideoPage:", err instanceof Error ? err.message : String(err));
    return null;
  }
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
  /** The page's images and videos when the caller has its HTML or markdown (S-local-53); else read from markdown links in `text`. */
  media?: MediaCandidate[];
}): Promise<SaveWebSourceResult> {
  // ROT47-scrambled paywall lines (BLOX CMS) are decoded before hashing, as in fetchAndCleanPage.
  const text = decodeScrambledLines(cleanText(input.text));
  if (!text) return { ok: false, message: "There is no text to save." };
  const hash = contentHash(text);
  const path = snapshotPathFor(hash);
  const upload = await input.db.storage
    .from(SNAPSHOT_BUCKET)
    .upload(path, new Blob([text], { type: "text/plain;charset=utf-8" }), { contentType: "text/plain; charset=utf-8", upsert: false });
  if (upload.error && !isAlreadyExists(upload.error as { message: string; statusCode?: string })) {
    return { ok: false, message: plainErrorText(upload.error.message, "The page text could not be stored. Try again.") };
  }
  const { data, error } = await input.db.rpc("add_source_item", {
    p_url: input.url,
    p_normalized_url: normalizeUrl(input.url),
    p_content_hash: hash,
    p_tier: input.tier,
    p_snapshot_path: path,
    p_title: input.title,
    p_publisher: input.publisher ?? undefined,
    p_publish_date: input.publishDate ?? statedPageDate(input.url, text)?.date ?? undefined, // S-local-100
    p_language: input.language ?? undefined,
    p_is_primary_publisher: input.isPrimaryPublisher,
  });
  if (error) {
    if (error.hint === "website_never") await input.db.rpc("count_refused_website", { p_url: input.url });
    return { ok: false, message: dbMessage(error, "The page could not be saved"), urlError: error.hint === "website_never" };
  }
  const row = data?.[0];
  if (!row) return { ok: false, message: "The page could not be saved (no row returned)." };
  if (row.created) await recordPageMedia(input.db, row.item_id, input.media ?? findMarkdownMedia(input.text, input.url));
  return { ok: true, itemId: row.item_id, created: row.created, text, title: input.title };
}
