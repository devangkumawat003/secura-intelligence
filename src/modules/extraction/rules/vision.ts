import { z } from "zod";
import { dockWordsIn, KNOWN_DOCK_VENDORS, vendorMentions } from "@/modules/claims";

/**
 * Image and video reading (owner decision 18 Nov 2026, S-local-53; ported from Dock Radar 2.0's media reader).
 * One vision call per image or video frame returns `visionOutputSchema` (strict JSON, `VISION_JSON_SCHEMA`); code
 * then decides whether the image is kept (`keepImage`) and writes its saved text (`imageDescription`), which is the
 * only thing the page reader sees of the image and the only words a quote from it can carry. Pure.
 *
 * The description names a dock maker or model only when the model read it from the image with high confidence;
 * an unidentified dock is "a drone dock (maker not visible)". The model's own free text and the text it read in
 * the image are kept only when they name no dock and no maker beyond what was identified, so the words never
 * name a dock the vision call did not identify. Software is named only from what the screen shows.
 */
export const VISION_KINDS = ["dock", "drone", "screen", "site", "people", "other"] as const;
export type VisionKind = (typeof VISION_KINDS)[number];
/** Kinds kept as proof (Dock Radar keeps the same four for its gallery). */
export const KEPT_VISION_KINDS = ["dock", "drone", "screen", "site"] as const satisfies readonly VisionKind[];

export const VISION_DOCK_VENDORS = ["DJI", "Skydio", "Other", "Unknown"] as const;
export const VISION_DOCK_MODELS = ["DJI Dock", "DJI Dock 2", "DJI Dock 3", "DJI Dock 4", "Skydio Dock", "Skydio Dock for X10"] as const;
export const VISION_SOFTWARE = ["FlytBase", "DJI FlightHub 2", "DroneDeploy", "Skydio Cloud", "Other"] as const;
export const VISION_CONFIDENCE = ["high", "medium", "low"] as const;

export const visionOutputSchema = z.object({
  kind: z.enum(VISION_KINDS),
  dockVendor: z.enum(VISION_DOCK_VENDORS).nullable(),
  dockModel: z.enum(VISION_DOCK_MODELS).nullable(),
  droneModel: z.string().trim().max(80).nullable(),
  software: z.enum(VISION_SOFTWARE).nullable(),
  softwareCues: z.string().trim().max(200).nullable(),
  readableText: z.string().trim().max(300).nullable(),
  description: z.string().trim().max(400),
  confidence: z.enum(VISION_CONFIDENCE),
  stockOrProduct: z.boolean(),
});
export type VisionOutput = z.infer<typeof visionOutputSchema>;

const nullable = (schema: Record<string, unknown>) => ({ anyOf: [schema, { type: "null" }] });
const str = (maxLength: number) => ({ type: "string", maxLength });
const en = (values: readonly string[]) => ({ type: "string", enum: [...values] });

/** The strict JSON Schema handed to the model (every property required, no extras). */
export const VISION_JSON_SCHEMA: Record<string, unknown> = {
  type: "object",
  additionalProperties: false,
  required: ["kind", "dockVendor", "dockModel", "droneModel", "software", "softwareCues", "readableText", "description", "confidence", "stockOrProduct"],
  properties: {
    kind: en(VISION_KINDS),
    dockVendor: nullable(en(VISION_DOCK_VENDORS)),
    dockModel: nullable(en(VISION_DOCK_MODELS)),
    droneModel: nullable(str(80)),
    software: nullable(en(VISION_SOFTWARE)),
    softwareCues: nullable(str(200)),
    readableText: nullable(str(300)),
    description: str(400),
    confidence: en(VISION_CONFIDENCE),
    stockOrProduct: { type: "boolean" },
  },
};

export type KeepDecision = { keep: true } | { keep: false; reason: "kind" | "low_confidence" | "stock_or_product" };

/** Kept: a dock, drone, screen or site, not low confidence, not a stock or manufacturer's product photo. */
export function keepImage(v: VisionOutput): KeepDecision {
  if (!(KEPT_VISION_KINDS as readonly string[]).includes(v.kind)) return { keep: false, reason: "kind" };
  if (v.stockOrProduct) return { keep: false, reason: "stock_or_product" };
  if (v.confidence === "low") return { keep: false, reason: "low_confidence" };
  return { keep: true };
}

export const KEEP_REASON_WORDS: Record<Exclude<KeepDecision, { keep: true }>["reason"], string> = {
  kind: "not a dock, drone, screen or site",
  low_confidence: "the image could not be read with confidence",
  stock_or_product: "a stock or manufacturer's product photo",
};

const modelVendor = (model: string): "DJI" | "Skydio" => (model.startsWith("Skydio") ? "Skydio" : "DJI");

/** The dock as the description names it: maker and model only from a high-confidence read. */
export function dockPhrase(v: Pick<VisionOutput, "dockVendor" | "dockModel" | "confidence">): string {
  const sure = v.confidence === "high";
  const model = sure && v.dockModel && (!v.dockVendor || v.dockVendor === modelVendor(v.dockModel)) ? v.dockModel : null;
  if (model) return `a ${model}`;
  if (sure && (v.dockVendor === "DJI" || v.dockVendor === "Skydio")) return `a ${v.dockVendor} drone dock (model not visible)`;
  if (v.dockVendor === "Other") return "a drone dock (maker not identified)";
  return "a drone dock (maker not visible)";
}

/** The drone model as read with high confidence; a "drone model" that names a dock or station is not a drone model. */
export function droneModelOf(v: Pick<VisionOutput, "droneModel" | "confidence">): string | null {
  const m = v.droneModel?.replace(/\s+/g, " ").trim();
  if (v.confidence !== "high" || !m) return null;
  return /dock|station|in a box|nest|hangar|hive/i.test(m) ? null : m;
}

/** The makers the description may name: the identified dock maker and the drone model's maker. */
function namedMakers(v: VisionOutput): Set<string> {
  const out = new Set<string>();
  const dock = dockPhrase(v);
  for (const m of vendorMentions(dock)) out.add(m.vendor.toLowerCase());
  const drone = droneModelOf(v);
  if (drone) for (const m of vendorMentions(drone)) out.add(m.vendor.toLowerCase());
  return out;
}

/** Free text (the model's description or what it read in the image) is kept only when it names no dock and no maker beyond the identified ones. */
export function safeFreeText(text: string | null | undefined, v: VisionOutput): string | null {
  const t = (text ?? "").replace(/\s+/g, " ").trim();
  if (!t) return null;
  if (dockWordsIn(t).length > 0) return null;
  const allowed = namedMakers(v);
  if (vendorMentions(t, KNOWN_DOCK_VENDORS).some((m) => !allowed.has(m.vendor.toLowerCase()))) return null;
  return t;
}

const sentence = (s: string) => (/[.!?]$/.test(s) ? s : `${s}.`);

export type ImageContext = {
  /** The saved page (or video) the image belongs to: names it in the words, so the same photo on two pages is two items. */
  parentItemId: string;
  /** A video frame: where it was taken ("0:42"). */
  frameClock?: string | null;
};

/** What the image shows, in plain words (one sentence per kind). */
export function kindSentence(v: VisionOutput): string {
  switch (v.kind) {
    case "dock":
      return `It shows ${dockPhrase(v)}.`;
    case "drone":
    {
      const drone = droneModelOf(v);
      return drone ? `It shows a drone: ${sentence(drone)}` : "It shows a drone (model not visible).";
    }
    case "screen":
      return "It shows a software screen or a control room.";
    case "site":
      return "It shows the site or building.";
    default:
      return "It shows something else.";
  }
}

/**
 * The saved text of a kept image or frame, built only from the vision fields; the reader quotes from these words.
 * No address goes into the words (a file name or page slug like "dji-dock-3.jpg" would name a dock the image did not
 * show); the item's address is its `url`. Example: "Photo from the saved page <id>.\nIt shows a DJI Dock 3."
 */
export function imageDescription(v: VisionOutput, ctx: ImageContext): string {
  const lines: string[] = [];
  lines.push(ctx.frameClock ? `Video frame at ${ctx.frameClock} from the saved video ${ctx.parentItemId}.` : `Photo from the saved page ${ctx.parentItemId}.`);
  lines.push(kindSentence(v));
  const drone = droneModelOf(v);
  if (v.kind === "dock" && drone) lines.push(`Drone: ${sentence(drone)}`);
  if (v.kind === "screen" && v.software && v.software !== "Other") lines.push(`Software on the screen: ${v.software}.`);
  const free = safeFreeText(v.description, v);
  if (free) lines.push(`Description: ${sentence(free)}`);
  const read = safeFreeText(v.readableText, v);
  if (read) lines.push(`Text visible in the image: "${read}".`);
  return lines.join("\n");
}

/** The title of an image item: what it shows and where it came from. */
export function imageTitle(v: VisionOutput, pageTitle: string | null, frameClock?: string | null): string {
  const what = v.kind === "dock" ? "Dock" : v.kind === "drone" ? "Drone" : v.kind === "screen" ? "Screen" : "Site";
  const where = (pageTitle ?? "").trim().slice(0, 160);
  return `${frameClock ? `Video frame ${frameClock}` : "Photo"} (${what})${where ? `: ${where}` : ""}`;
}

/** The vision call's user text: what the page says the image shows, as a hint only. */
export function visionUserText(ctx: { pageUrl: string; pageTitle: string | null; caption: string | null; frameClock?: string | null }): string {
  return [
    `PAGE: ${ctx.pageUrl}`,
    `PAGE TITLE: ${ctx.pageTitle ?? ""}`,
    ctx.frameClock ? `THIS IS A FRAME OF THE VIDEO AT ${ctx.frameClock}.` : null,
    ctx.caption ? `THE PAGE CAPTIONS THIS IMAGE: "${ctx.caption.slice(0, 300)}". Use it to know where to look; report only what the image shows.` : null,
  ]
    .filter(Boolean)
    .join("\n");
}
