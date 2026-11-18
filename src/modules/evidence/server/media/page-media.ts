import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import { z } from "zod";
import type { Database } from "@/shared/db/types";
import { MEDIA_FOUND_AS, MEDIA_KINDS, mediaParamsSchema, type MediaCandidate, type MediaParams } from "../../rules/media";

/**
 * `page_media` (S-local-53, owned by evidence): the images and videos found on a newly saved page, waiting for the
 * media step (extraction) to read them before the page reader runs. Written only through `record_page_media` /
 * `set_page_media_status` (security definer, authorize + audit). Recording never blocks or fails a save.
 */
type Db = SupabaseClient<Database>;

/** Private Storage bucket for the kept images and frames (same policies as `snapshots`). */
export const MEDIA_BUCKET = "media";

export const PAGE_MEDIA_STATUSES = ["pending", "read", "skipped", "failed"] as const;
export type PageMediaStatus = (typeof PAGE_MEDIA_STATUSES)[number];

const SWITCH_TTL_MS = 60_000;
let switchCache: { at: number; on: boolean } | null = null;

/**
 * Is image and video reading on? Only when the `vision` step switch row exists and is on, and all AI is on. A missing
 * row is OFF (unlike `ai_enabled`, where a missing step row counts as on), so nothing runs before S-local-53 adds the
 * row, switched off. Cached for a minute per process; any error reads as off.
 */
export async function mediaStepOn(db: Db): Promise<boolean> {
  if (switchCache && Date.now() - switchCache.at < SWITCH_TTL_MS) return switchCache.on;
  let on = false;
  try {
    const { data, error } = await db.from("ai_switch").select("scope, key, enabled").in("scope", ["all", "step"]).in("key", ["", "vision"]);
    if (!error && data) {
      const step = data.find((r) => r.scope === "step" && r.key === "vision");
      const all = data.find((r) => r.scope === "all" && r.key === "");
      on = !!step?.enabled && (all?.enabled ?? true);
    }
  } catch {
    on = false;
  }
  switchCache = { at: Date.now(), on };
  return on;
}

/** Forget the cached switch (tests, or right after a person changes it in this process). */
export const resetMediaSwitchCache = () => {
  switchCache = null;
};

/**
 * Records a saved page's media candidates as pending. Quiet: off, nothing found, or any failure → nothing happens and
 * the save goes on exactly as before. Returns how many rows were added.
 */
export async function recordPageMedia(db: Db, itemId: string, media: readonly MediaCandidate[] | undefined): Promise<number> {
  if (!media?.length) return 0;
  try {
    if (!(await mediaStepOn(db))) return 0;
    const { data, error } = await db.rpc("record_page_media", {
      p_source_item_id: itemId,
      p_media: media.map((m) => ({ kind: m.kind, url: m.url, found_as: m.foundAs, caption: m.caption })),
    });
    if (error) {
      console.warn("recordPageMedia:", error.message);
      return 0;
    }
    return typeof data === "number" ? data : 0;
  } catch (err) {
    console.warn("recordPageMedia:", err instanceof Error ? err.message : String(err));
    return 0;
  }
}

const pageMediaRow = z.object({
  id: z.uuid(),
  kind: z.enum(MEDIA_KINDS),
  url: z.string(),
  found_as: z.enum(MEDIA_FOUND_AS),
  caption: z.string().nullable(),
  status: z.enum(PAGE_MEDIA_STATUSES),
});
export type PageMediaRow = { id: string; kind: MediaCandidate["kind"]; url: string; foundAs: MediaCandidate["foundAs"]; caption: string | null; status: PageMediaStatus };

/** A page's media rows in the order they were found (pending only by default). */
export async function listPageMedia(db: Db, itemId: string, status: PageMediaStatus | "all" = "pending"): Promise<PageMediaRow[]> {
  let q = db.from("page_media").select("id, kind, url, found_as, caption, status").eq("source_item_id", itemId).order("position", { ascending: true });
  if (status !== "all") q = q.eq("status", status);
  const { data, error } = await q.limit(100);
  if (error) throw new Error(`page_media: ${error.message}`);
  return z
    .array(pageMediaRow)
    .parse(data ?? [])
    .map((r) => ({ id: r.id, kind: r.kind, url: r.url, foundAs: r.found_as, caption: r.caption, status: r.status }));
}

/** Marks one media row read / skipped / failed, with the item it became and a plain reason. */
export async function setPageMediaStatus(db: Db, input: { id: string; status: Exclude<PageMediaStatus, "pending">; reason?: string | null; mediaItemId?: string | null }): Promise<void> {
  const { error } = await db.rpc("set_page_media_status", {
    p_id: input.id,
    p_status: input.status,
    p_reason: input.reason ? input.reason.slice(0, 300) : undefined,
    p_media_item_id: input.mediaItemId ?? undefined,
  });
  if (error) throw new Error(`set_page_media_status: ${error.message}`);
}

const imageItemRow = z.object({ id: z.uuid(), url: z.string(), title: z.string().nullable(), snapshot_path: z.string().nullable(), fetched_at: z.string() });
export type ImageItemRow = { id: string; url: string; title: string | null; snapshotPath: string | null };

/** The kept images and frames saved from one page or video (`capture_kind` image, `parent_item_id` = it), oldest first. */
export async function listImageItems(db: Db, parentItemId: string, limit = 12): Promise<ImageItemRow[]> {
  const { data, error } = await db
    .from("source_item")
    .select("id, url, title, snapshot_path, fetched_at")
    .eq("parent_item_id", parentItemId)
    .eq("capture_kind", "image")
    .order("fetched_at", { ascending: true })
    .limit(limit);
  if (error) throw new Error(`image items: ${error.message}`);
  return z
    .array(imageItemRow)
    .parse(data ?? [])
    .map((r) => ({ id: r.id, url: r.url, title: r.title, snapshotPath: r.snapshot_path }));
}

/** The media limits from `rule_version 'media'` (S-local-53), else the defaults in `mediaParamsSchema`. */
export async function loadMediaParams(db: Db): Promise<MediaParams> {
  const now = new Date().toISOString();
  try {
    const { data } = await db
      .from("rule_version")
      .select("params")
      .eq("rule", "media")
      .eq("program", "dfr")
      .lte("valid_from", now)
      .or(`valid_to.is.null,valid_to.gt.${now}`)
      .order("version", { ascending: false })
      .limit(1)
      .maybeSingle();
    const parsed = mediaParamsSchema.safeParse(data?.params ?? {});
    return parsed.success ? parsed.data : mediaParamsSchema.parse({});
  } catch {
    return mediaParamsSchema.parse({});
  }
}
