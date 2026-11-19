import "server-only";
import { plainErrorText, plainRpcError } from "@/shared/db-errors";
import { createClient } from "@/shared/supabase/server";
import { cleanText, contentHash } from "../../rules/content-hash";
import { internalSourceAddress, type NonWebCaptureKind } from "../../rules/capture";
import { SNAPSHOT_BUCKET, snapshotPathFor } from "../pages/queries";

/**
 * Save text that did not come from fetching a URL (S-local-11): pasted text,
 * a team note, or the text pulled out of an uploaded file. Same steps as a
 * web page: snapshot in storage, then add_source_item (idempotent on the
 * internal address + content hash). The DB decides the tier (rule 9.1 v4, S-local-81): a team note is Primary
 * (signed by the caller), a CRM carrier Weak, anything asked Weak is Strong.
 */
export type SaveTextSourceInput = {
  kind: NonWebCaptureKind;
  text: string;
  /** "Event app agenda", "Brochure", "Met at booth 12"… */
  capturedFrom: string;
  title: string;
  tier: "primary" | "strong" | "weak";
  isPrimaryPublisher: boolean;
  /** Files only: where the original is stored and its type. */
  file?: { path: string; type: string };
};

export type SaveSourceResult =
  | { ok: true; itemId: string; created: boolean; text: string }
  | { ok: false; message: string };

export const isAlreadyExists = (error: { message: string; statusCode?: string | number }) =>
  String(error.statusCode ?? "") === "409" || /already exists|duplicate/i.test(error.message);

export function plainSourceError(error: { code?: string; message: string }, fallback: string): string {
  return plainRpcError(error, fallback);
}

export async function saveTextSource(input: SaveTextSourceInput): Promise<SaveSourceResult> {
  const text = cleanText(input.text);
  if (!text) return { ok: false, message: "There is no text to save." };
  const hash = contentHash(text);
  const address = internalSourceAddress(input.kind, hash);
  const supabase = await createClient();

  const path = snapshotPathFor(hash);
  const upload = await supabase.storage
    .from(SNAPSHOT_BUCKET)
    .upload(path, new Blob([text], { type: "text/plain;charset=utf-8" }), { contentType: "text/plain; charset=utf-8", upsert: false });
  if (upload.error && !isAlreadyExists(upload.error as { message: string; statusCode?: string })) {
    return { ok: false, message: plainErrorText(upload.error.message, "The text could not be stored. Try again.") };
  }

  const { data, error } = await supabase.rpc("add_source_item", {
    p_url: address,
    p_normalized_url: address,
    p_content_hash: hash,
    p_tier: input.tier,
    p_snapshot_path: path,
    p_title: input.title,
    p_is_primary_publisher: input.isPrimaryPublisher,
    p_capture_kind: input.kind,
    p_captured_from: input.capturedFrom,
    p_file_path: input.file?.path,
    p_file_type: input.file?.type,
  });
  if (error) return { ok: false, message: plainSourceError(error, "The text could not be saved") };
  const row = data?.[0];
  if (!row) return { ok: false, message: "The text could not be saved (no row returned)." };
  return { ok: true, itemId: row.item_id, created: row.created, text };
}
