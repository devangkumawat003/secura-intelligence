import "server-only";
import { createHash } from "node:crypto";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/shared/db/types";
import { decodeScrambledLines } from "@/shared/scrambled-text";
import { cleanText, contentHash } from "../../rules/content-hash";
import { normalizeUrl } from "../../rules/url";
import { uploadDateIso } from "../../rules/video-text";
import { fetchPublicBinary, FetchPageError } from "../pages/fetch-page";
import { SNAPSHOT_BUCKET, snapshotPathFor } from "../pages/queries";
import { MEDIA_BUCKET } from "./page-media";
import type { VideoRead } from "./video";

/**
 * The two media save paths (S-local-53), both through `add_source_item` like every other source:
 * - a video: its own publication (its own origin), url = the video's address, text = title + description +
 *   transcript, capture_kind `video`, optionally the page it was embedded in as `parent_item_id`;
 * - a kept image or video frame: capture_kind `image`, the file in the private bucket `media`, text = the
 *   description built from the vision call, `parent_item_id` = its page or video. The database gives it the parent's
 *   origin root, tier and primary-publisher flag, so it never counts as a second origin (rule 9.1). Its key is the
 *   internal address `secura://image/<content hash>`, so it never shows up in an address lookup of a web page.
 */
type Db = SupabaseClient<Database>;

export type SaveMediaResult = { ok: true; itemId: string; created: boolean; text: string } | { ok: false; message: string };

const isAlreadyExists = (error: { message: string; statusCode?: string | number }) => String(error.statusCode ?? "") === "409" || /already exists|duplicate/i.test(error.message);

async function storeSnapshot(db: Db, text: string): Promise<{ ok: true; hash: string; path: string } | { ok: false; message: string }> {
  const hash = contentHash(text);
  const path = snapshotPathFor(hash);
  const upload = await db.storage.from(SNAPSHOT_BUCKET).upload(path, new Blob([text], { type: "text/plain;charset=utf-8" }), { contentType: "text/plain; charset=utf-8", upsert: false });
  if (upload.error && !isAlreadyExists(upload.error as { message: string; statusCode?: string })) return { ok: false, message: `The text could not be stored: ${upload.error.message}` };
  return { ok: true, hash, path };
}

const firstRow = (data: unknown): { item_id: string; created: boolean } | null => {
  const row = Array.isArray(data) ? (data[0] as unknown) : null;
  if (row && typeof row === "object" && "item_id" in row && typeof row.item_id === "string") return { item_id: row.item_id, created: "created" in row && row.created === true };
  return null;
};

/** Saves a video (read by `readVideo`) as a `video` source item. */
export async function saveVideoSource(input: {
  db: Db;
  video: VideoRead;
  tier: "primary" | "strong" | "weak";
  isPrimaryPublisher: boolean;
  /** The page the video was embedded in (lineage only: a video is its own publication). */
  parentItemId?: string | null;
}): Promise<SaveMediaResult> {
  const text = decodeScrambledLines(cleanText(input.video.text));
  if (!text) return { ok: false, message: "The video has no title, description or captions to save." };
  const snap = await storeSnapshot(input.db, text);
  if (!snap.ok) return snap;
  const info = input.video.info;
  const { data, error } = await input.db.rpc("add_source_item", {
    p_url: input.video.url,
    p_normalized_url: normalizeUrl(input.video.url),
    p_content_hash: snap.hash,
    p_tier: input.tier,
    p_snapshot_path: snap.path,
    p_title: (info.title ?? "").slice(0, 500) || input.video.url,
    p_publisher: info.channel ?? info.uploader ?? undefined,
    p_publish_date: uploadDateIso(info.upload_date) ?? undefined,
    p_language: input.video.transcriptLanguage ?? info.language ?? undefined,
    p_is_primary_publisher: input.isPrimaryPublisher,
    p_capture_kind: "video",
    p_parent_item_id: input.parentItemId ?? undefined,
  });
  if (error) return { ok: false, message: `The video could not be saved: ${error.message}` };
  const row = firstRow(data);
  if (!row) return { ok: false, message: "The video could not be saved (no row returned)." };
  return { ok: true, itemId: row.item_id, created: row.created, text };
}

export const IMAGE_TYPES = ["image/jpeg", "image/png", "image/webp", "image/gif"] as const;
export type ImageType = (typeof IMAGE_TYPES)[number];
const EXT: Record<ImageType, string> = { "image/jpeg": "jpg", "image/png": "png", "image/webp": "webp", "image/gif": "gif" };

/** `secura://image/<content hash>`: an image item's key (never a web page's address). */
export const imageItemKey = (hash: string) => `secura://image/${hash}`;

/** Saves a kept image or video frame: the file in `media`, the description as its text, the parent as its page. */
export async function saveImageSource(input: {
  db: Db;
  parentItemId: string;
  /** The image's address, or the video's address with `#t=<seconds>` for a frame. */
  url: string;
  bytes: Buffer;
  contentType: ImageType;
  /** The description (`imageDescription`): the words the reader may quote. */
  text: string;
  title: string;
  /** Passed for completeness; the database takes the parent's tier. */
  tier: "primary" | "strong" | "weak";
  language?: string | null;
}): Promise<SaveMediaResult> {
  const text = cleanText(input.text);
  if (!text) return { ok: false, message: "The image has no description to save." };
  const fileHash = createHash("sha256").update(input.bytes).digest("hex");
  const filePath = `items/${fileHash}.${EXT[input.contentType]}`;
  const up = await input.db.storage.from(MEDIA_BUCKET).upload(filePath, new Blob([new Uint8Array(input.bytes)], { type: input.contentType }), { contentType: input.contentType, upsert: false });
  if (up.error && !isAlreadyExists(up.error as { message: string; statusCode?: string })) return { ok: false, message: `The image could not be stored: ${up.error.message}` };
  const snap = await storeSnapshot(input.db, text);
  if (!snap.ok) return snap;
  const { data, error } = await input.db.rpc("add_source_item", {
    p_url: input.url,
    p_normalized_url: imageItemKey(snap.hash),
    p_content_hash: snap.hash,
    p_tier: input.tier,
    p_snapshot_path: snap.path,
    p_title: input.title.slice(0, 500),
    p_language: input.language ?? undefined,
    p_capture_kind: "image",
    p_file_path: filePath,
    p_file_type: input.contentType,
    p_parent_item_id: input.parentItemId,
  });
  if (error) return { ok: false, message: `The image could not be saved: ${error.message}` };
  const row = firstRow(data);
  if (!row) return { ok: false, message: "The image could not be saved (no row returned)." };
  return { ok: true, itemId: row.item_id, created: row.created, text };
}

export type DownloadedImage = { ok: true; bytes: Buffer; contentType: ImageType; sha1: string } | { ok: false; reason: string; tooSmall?: boolean };

/** Downloads one image found on a page (SSRF-safe; image types only; size limits; < minBytes = an icon or thumbnail). */
export async function downloadImage(url: string, limits: { minBytes: number; maxBytes: number }): Promise<DownloadedImage> {
  try {
    const got = await fetchPublicBinary(url, { maxBytes: limits.maxBytes, types: IMAGE_TYPES });
    if (got.bytes.length < limits.minBytes) return { ok: false, reason: `smaller than ${Math.round(limits.minBytes / 1000)} KB`, tooSmall: true };
    return { ok: true, bytes: got.bytes, contentType: got.contentType as ImageType, sha1: createHash("sha1").update(got.bytes).digest("hex") };
  } catch (err) {
    return { ok: false, reason: err instanceof FetchPageError || err instanceof Error ? err.message : String(err) };
  }
}
