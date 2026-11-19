import "server-only";
import {
  downloadImage,
  listPageMedia,
  loadMediaParams,
  mediaStepOn,
  readVideo,
  saveImageSource,
  saveVideoSource,
  setPageMediaStatus,
  type ImageType,
  type PageMediaRow,
} from "@/modules/evidence/server";
import { canonicalVideoUrl, type MediaParams } from "@/modules/evidence";
import { imageDescription, imageTitle, keepImage, KEEP_REASON_WORDS, VISION_JSON_SCHEMA, visionOutputSchema, visionUserText, type VisionOutput } from "../rules/vision";
import type { Db } from "./db";
import { livePrompt, type LivePrompt } from "./prompts";
import { chatJson, modelFor, type AiProviderConfig } from "./provider";
import { beginRun, finishRun } from "./runs";
import { loadAiBudget, loadAiUsage } from "./worker";

/**
 * The media step (owner decision 18 Nov 2026, S-local-53), run by the reading lane right before the page reader
 * reads a page: the page's pending images and videos (`page_media`, found at save time) are read so the reader can
 * use them as proof.
 * - Image: downloaded (SSRF-safe, image types only, < 15 KB skipped, deduped by content), one vision call (step
 *   `vision`, an `ai_run` each), kept only when it shows a dock, drone, screen or site (`keepImage`); a kept image is
 *   saved as its own `image` source item under the page (file in the `media` bucket, its description as its text).
 * - Video: captions as its text, saved as its own `video` source item (an embedded video; a page that is itself a
 *   video already is one), plus a few key frames read like images; the frames and the temporary copy are deleted.
 * Off unless the `vision` switch row exists and is on; within the monthly AI budget shared with the reader; never on
 * a page the word sort called noise; a page's limits from `rule_version 'media'`. Never throws: a failure is noted on
 * the media row and the page is read as before (FR-AIC-11). No transaction is held across a download or model call.
 */
export type MediaStepResult = { costUsd: number; visionCalls: number; imagesKept: number; videosRead: number; note: string | null };

const NOTHING: MediaStepResult = { costUsd: 0, visionCalls: 0, imagesKept: 0, videosRead: 0, note: null };

type Item = { id: string; url: string; title: string | null; source_id: string | null; language: string | null; capture_kind: string; tier: string };
type Ctx = { db: Db; config: AiProviderConfig; trigger: "job" | "ui"; item: Item; params: MediaParams; prompt: LivePrompt; model: string; perRunUsd: number };
type Tally = { costUsd: number; visionCalls: number; imagesKept: number; videosRead: number; hashes: Set<string> };

const tierOf = (t: string): "primary" | "strong" | "weak" => (t === "primary" || t === "strong" || t === "weak" ? t : "strong");

async function mark(db: Db, row: PageMediaRow, status: "read" | "skipped" | "failed", reason: string | null, mediaItemId: string | null = null) {
  try {
    await setPageMediaStatus(db, { id: row.id, status, reason, mediaItemId });
  } catch (err) {
    console.warn("media step: could not mark", row.url, err instanceof Error ? err.message : String(err));
  }
}

/** One vision call with its own ai_run. */
async function vision(ctx: Ctx, input: { bytes: Buffer; contentType: ImageType; caption: string | null; frameClock?: string | null; imageUrl: string }): Promise<{ ok: true; out: VisionOutput; costUsd: number } | { ok: false; reason: string; costUsd: number }> {
  const runId = await beginRun(ctx.db, {
    step: "vision",
    promptVersionId: ctx.prompt.id,
    model: ctx.model,
    sourceItemId: ctx.item.id,
    trigger: ctx.trigger,
    goal: input.frameClock ? "video frame" : "image",
    params: { imageUrl: input.imageUrl, frame: input.frameClock ?? null },
  });
  try {
    const res = await chatJson(
      ctx.config,
      {
        model: ctx.model,
        system: ctx.prompt.body,
        user: visionUserText({ pageUrl: ctx.item.url, pageTitle: ctx.item.title, caption: input.caption, frameClock: input.frameClock }),
        images: [{ mediaType: input.contentType, base64: input.bytes.toString("base64") }],
        schemaName: "vision_output",
        schema: VISION_JSON_SCHEMA,
        maxTokens: 800,
        timeoutMs: 90_000,
      },
      (raw) => visionOutputSchema.parse(raw),
    );
    const keep = keepImage(res.json);
    await finishRun(ctx.db, runId, {
      status: "succeeded",
      tokensIn: res.tokensIn,
      tokensOut: res.tokensOut,
      costUsd: res.costUsd,
      proposals: 0,
      dropped: keep.keep ? [] : [{ question: "image", field: "kind", value: res.json.kind, reason: KEEP_REASON_WORDS[keep.reason], detail: input.imageUrl }],
    });
    return { ok: true, out: res.json, costUsd: res.costUsd };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    await finishRun(ctx.db, runId, { status: "failed", error: message });
    return { ok: false, reason: `the image could not be read: ${message.slice(0, 200)}`, costUsd: 0 };
  }
}

const capsReached = (ctx: Ctx, t: Tally) =>
  t.visionCalls >= ctx.params.maxVisionCallsPerPage ? "the page's limit of image readings is reached" : t.imagesKept >= ctx.params.maxImagesPerPage ? "the page's limit of kept images is reached" : t.costUsd >= ctx.perRunUsd ? "the per-run AI budget is reached" : null;

/** Reads one image or frame and saves it when kept. Returns the saved item id, or the reason it was not kept. */
async function readOne(ctx: Ctx, t: Tally, input: { parentItemId: string; url: string; bytes: Buffer; contentType: ImageType; caption: string | null; frameClock?: string | null; parentTitle: string | null }): Promise<{ itemId: string } | { reason: string; failed?: boolean }> {
  const v = await vision(ctx, { bytes: input.bytes, contentType: input.contentType, caption: input.caption, frameClock: input.frameClock, imageUrl: input.url });
  t.visionCalls++;
  t.costUsd += v.costUsd;
  if (!v.ok) return { reason: v.reason, failed: true };
  const keep = keepImage(v.out);
  if (!keep.keep) return { reason: KEEP_REASON_WORDS[keep.reason] };
  const saved = await saveImageSource({
    db: ctx.db,
    parentItemId: input.parentItemId,
    url: input.url,
    bytes: input.bytes,
    contentType: input.contentType,
    text: imageDescription(v.out, { parentItemId: input.parentItemId, frameClock: input.frameClock ?? null }),
    title: imageTitle(v.out, input.parentTitle, input.frameClock ?? null),
    tier: tierOf(ctx.item.tier),
    language: "en",
  });
  if (!saved.ok) return { reason: saved.message, failed: true };
  t.imagesKept++;
  return { itemId: saved.itemId };
}

async function readImageRow(ctx: Ctx, t: Tally, row: PageMediaRow) {
  const cap = capsReached(ctx, t);
  if (cap) return mark(ctx.db, row, "skipped", cap);
  const dl = await downloadImage(row.url, { minBytes: ctx.params.minImageBytes, maxBytes: ctx.params.maxImageBytes });
  if (!dl.ok) return mark(ctx.db, row, dl.tooSmall ? "skipped" : "failed", dl.reason);
  if (t.hashes.has(dl.sha1)) return mark(ctx.db, row, "skipped", "the same image as another on the page");
  t.hashes.add(dl.sha1);
  const r = await readOne(ctx, t, { parentItemId: ctx.item.id, url: row.url, bytes: dl.bytes, contentType: dl.contentType, caption: row.caption, parentTitle: ctx.item.title });
  if ("itemId" in r) return mark(ctx.db, row, "read", null, r.itemId);
  return mark(ctx.db, row, r.failed ? "failed" : "skipped", r.reason);
}

async function readVideoRow(ctx: Ctx, t: Tally, row: PageMediaRow) {
  if (t.videosRead >= ctx.params.maxVideosPerPage) return mark(ctx.db, row, "skipped", "the page's limit of videos is reached");
  const self = row.foundAs === "page" || canonicalVideoUrl(ctx.item.url) === row.url;
  const read = await readVideo(row.url, {
    language: ctx.item.language,
    limits: { maxSeconds: ctx.params.maxVideoSeconds, maxBytes: ctx.params.maxVideoBytes },
    frames: capsReached(ctx, t) ? 0 : ctx.params.framesPerVideo,
    timeoutMs: ctx.params.videoTimeoutSeconds * 1000,
  });
  if (!read.ok) return mark(ctx.db, row, "skipped", read.reason);
  t.videosRead++;
  // The page itself is the video: its frames hang under it. An embedded video becomes its own item (its own origin).
  let videoItemId = ctx.item.id;
  let videoTitle = ctx.item.title;
  if (!self) {
    const tier = tierOf(ctx.item.tier);
    const saved = await saveVideoSource({ db: ctx.db, video: read.video, tier: tier === "primary" ? "strong" : tier, isPrimaryPublisher: false, parentItemId: ctx.item.id });
    if (!saved.ok) return mark(ctx.db, row, "failed", saved.message);
    videoItemId = saved.itemId;
    videoTitle = read.video.info.title ?? null;
  }
  const notes = [...read.video.notes];
  for (const f of read.video.frames) {
    const cap = capsReached(ctx, t);
    if (cap) {
      notes.push(cap);
      break;
    }
    const r = await readOne(ctx, t, { parentItemId: videoItemId, url: `${read.video.url}#t=${Math.round(f.seconds)}`, bytes: f.bytes, contentType: "image/jpeg", caption: null, frameClock: f.clock, parentTitle: videoTitle });
    if (!("itemId" in r) && r.failed) notes.push(`frame ${f.clock}: ${r.reason}`);
  }
  return mark(ctx.db, row, "read", notes.length ? notes.join("; ").slice(0, 300) : null, videoItemId);
}

/** Reads the page's pending images and videos. Returns what it cost; never throws. */
export async function readPageMedia(db: Db, itemId: string, opts: { config: AiProviderConfig; trigger: "job" | "ui" }): Promise<MediaStepResult> {
  try {
    if (!(await mediaStepOn(db))) return NOTHING;
    const { data: itemData } = await db.from("source_item").select("id, url, title, source_id, language, capture_kind, tier").eq("id", itemId).maybeSingle();
    const item = itemData as Item | null;
    if (!item || item.capture_kind === "image") return NOTHING;
    const enabled = await db.rpc("ai_enabled", { p_step: "vision", p_source_id: item.source_id ?? undefined });
    if (enabled.error || !enabled.data) return NOTHING;

    const pending = await listPageMedia(db, itemId, "pending");
    if (!pending.length) return NOTHING;
    const { data: triage } = await db.from("page_triage").select("word_sort").eq("source_item_id", itemId).maybeSingle();
    if (triage?.word_sort === "noise") {
      for (const row of pending) await mark(db, row, "skipped", "the page was sorted as noise");
      return { ...NOTHING, note: "noise page" };
    }
    const [budget, usage, params] = await Promise.all([loadAiBudget(db), loadAiUsage(db), loadMediaParams(db)]);
    if (usage.monthUsd >= budget.monthlyUsd) return { ...NOTHING, note: "monthly AI budget used up" }; // rows stay pending
    const prompt = await livePrompt(db, "vision");
    const model = modelFor(opts.config, "reader", prompt.model);
    if (!model) return NOTHING;

    const ctx: Ctx = { db, config: opts.config, trigger: opts.trigger, item, params, prompt, model, perRunUsd: budget.perRunUsd };
    const t: Tally = { costUsd: 0, visionCalls: 0, imagesKept: 0, videosRead: 0, hashes: new Set() };
    for (const row of pending.filter((r) => r.kind === "image")) await readImageRow(ctx, t, row);
    for (const row of pending.filter((r) => r.kind === "video")) await readVideoRow(ctx, t, row);
    return { costUsd: t.costUsd, visionCalls: t.visionCalls, imagesKept: t.imagesKept, videosRead: t.videosRead, note: null };
  } catch (err) {
    console.warn("media step:", itemId, err instanceof Error ? err.message : String(err));
    return NOTHING;
  }
}
