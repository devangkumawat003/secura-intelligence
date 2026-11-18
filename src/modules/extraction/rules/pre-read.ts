import { z } from "zod";

/**
 * Pre-read check (owner, 18 Nov 2026: "go ahead" on filtering before the AI read, copied from Dock Radar's Reader
 * pre-check and scope gate). Code only, no model call: decides whether the page reader spends a read on a queued page.
 * A skipped page is never hidden or deleted: it stays in Unread and a person can still click Read with AI on it.
 *
 *   noise        our own word sort already marked the page as noise (no drone or dock word where it matters)
 *   same_title   another saved page with the same headline (another outlet or a syndicated copy) was read in the window
 *   delivery     the headline is about a drone delivery service only (Wing, Zipline, …) with no public-safety word
 *
 * Thresholds and words live in `rule_version 'pre_read'` (S-local-52). Without that row the check is off and the
 * reader behaves as before. Pure, no I/O.
 */
export const preReadParamsSchema = z.object({
  skipNoise: z.boolean().default(true),
  /** Same headline read within this many days either side → skip. 0 switches the check off. */
  sameTitleDays: z.number().int().min(0).max(90).default(14),
  /** Headlines shorter than this (after folding) are too generic to call the same story. */
  minTitleChars: z.number().int().min(10).max(200).default(24),
  skipDelivery: z.boolean().default(true),
});
export type PreReadParams = z.infer<typeof preReadParamsSchema>;

export type PreReadPage = { id: string; title: string | null; wordSort: "relevant" | "maybe" | "noise" | null; fetchedAt: string };
export type ReadTitle = { id: string; key: string; at: string };
export type PreReadDecision = { read: true } | { read: false; reason: "noise" | "same_title" | "delivery"; detail: string; sameAs?: string };

/** Headline key: NFKC, casefold, the trailing " - Publisher" / " | Publisher" dropped, letters and digits of every script kept. */
export function titleKey(title: string | null): string {
  if (!title) return "";
  const t = title
    .normalize("NFKC")
    .replace(/\s+[-–—|]\s+[^-–—|]{1,60}$/u, "")
    .toLowerCase();
  return t.replace(/[^\p{L}\p{N}]+/gu, " ").trim();
}

// Delivery-only programmes (Dock Radar scope rule D125). "Wing" counts only as the capitalised company name.
const DELIVERY_COMPANY = /\b(?:Zipline|Flytrex|DroneUp|Manna|Prime Air|Matternet|Walmart)\b/i;
/** Case-sensitive: "Wing drone…" / "Wing delivery…" is the company; "fixed-wing", "Wing Loong" are not. */
const WING_COMPANY = /(?<![-\w])Wing (?:drone|delivery|deliveries)/;
const DELIVERY_WORDS = /\b(?:drone delivery|delivery drones?|parcel drones?|food delivery)\b/i;
const PUBLIC_SAFETY = /\b(?:police|polic[ií]a|polizei|politie|polis|fire|pompier|feuerwehr|brandweer|rescue|sheriff|emergency|first respon|DFR|dock|security|inspection|surveillance)\w*/i;

function isDeliveryOnly(title: string): boolean {
  const hit = DELIVERY_COMPANY.test(title) || WING_COMPANY.test(title) || DELIVERY_WORDS.test(title);
  return hit && !PUBLIC_SAFETY.test(title);
}

const DAY = 86_400_000;

export function preReadDecision(page: PreReadPage, readTitles: readonly ReadTitle[], params: PreReadParams): PreReadDecision {
  if (params.skipNoise && page.wordSort === "noise") return { read: false, reason: "noise", detail: "the word sort marked this page as noise" };
  const title = page.title ?? "";
  if (params.skipDelivery && title && isDeliveryOnly(title)) return { read: false, reason: "delivery", detail: "the headline is about drone delivery only" };
  if (params.sameTitleDays > 0) {
    const key = titleKey(title);
    if (key.length >= params.minTitleChars) {
      const at = new Date(page.fetchedAt).getTime();
      const twin = readTitles.find((r) => r.id !== page.id && r.key === key && Math.abs(new Date(r.at).getTime() - at) <= params.sameTitleDays * DAY);
      if (twin) return { read: false, reason: "same_title", detail: "a page with the same headline was already read", sameAs: twin.id };
    }
  }
  return { read: true };
}
