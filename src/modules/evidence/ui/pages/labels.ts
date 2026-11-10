import type { MentionKind, MentionResolution, PageDerivation, PageTier } from "../../server/pages/types";

import { DERIVATION_WORDS, internalSourceLabel, NAME_KIND_WORDS, NAME_STATUS_WORDS, TIER_WORDS } from "@/shared/ui/words";

/** Plain words for the saved-page screens (shared words: @/shared/ui/words). */

export const TIER_LABELS: Record<PageTier, string> = {
  primary: TIER_WORDS.primary.label,
  strong: TIER_WORDS.strong.label,
  weak: TIER_WORDS.weak.label,
};

export const TIER_HELP: Record<PageTier, string> = {
  primary: TIER_WORDS.primary.hint,
  strong: TIER_WORDS.strong.hint,
  weak: TIER_WORDS.weak.hint,
};

export const TIER_COLOR = { primary: "positive", strong: "information", weak: "neutral" } as const;

export const KIND_LABELS: Record<MentionKind, string> = NAME_KIND_WORDS;

export const RESOLUTION_LABELS: Record<MentionResolution, string> = NAME_STATUS_WORDS;

/** docs/design.md §2 semantic colours. */
export const RESOLUTION_COLOR = {
  auto_linked: "positive",
  linked: "positive",
  created: "positive",
  review: "notice",
  proposed: "notice",
  dismissed: "neutral",
} as const satisfies Record<MentionResolution, "positive" | "notice" | "neutral" | "negative">;

export const DERIVATION_LABELS: Record<PageDerivation, string> = DERIVATION_WORDS;
/** "copy" → "a copy" for sentences: "This page is a copy of …". */
export const DERIVATION_NOUN: Record<PageDerivation, string> = { copy: "a copy", translation: "a translation", summary: "a summary" };

/** "Guarda Regional · added 14 May 2026" for a page card. */
export function pageByline(p: { publisher: string | null; url: string; fetchedAt: string }): string {
  return [p.publisher ?? shortUrl(p.url), `added ${formatDay(p.fetchedAt) ?? "recently"}`].join(" · ");
}

const DAY = new Intl.DateTimeFormat("en-GB", { timeZone: "UTC", day: "numeric", month: "short", year: "numeric" });
const DAY_TIME = new Intl.DateTimeFormat("en-GB", {
  timeZone: "UTC",
  day: "numeric",
  month: "short",
  year: "numeric",
  hour: "2-digit",
  minute: "2-digit",
});

/** "14 May 2026" in UTC (same string on server and client). */
export function formatDay(value: string | null): string | null {
  if (!value) return null;
  const d = new Date(value.length === 10 ? `${value}T00:00:00Z` : value);
  return Number.isNaN(d.getTime()) ? null : DAY.format(d);
}

/** "14 May 2026, 09:30 UTC". */
export function formatDayTime(value: string | null): string | null {
  if (!value) return null;
  const d = new Date(value);
  return Number.isNaN(d.getTime()) ? null : `${DAY_TIME.format(d)} UTC`;
}

/** "jornaldotejo.example/noticias/1" for compact URL display. */
export function shortUrl(url: string): string {
  const internal = internalSourceLabel(url);
  if (internal) return internal;
  try {
    const u = new URL(url);
    const path = u.pathname === "/" ? "" : u.pathname;
    const s = `${u.hostname.replace(/^www\./, "")}${path}`;
    return s.length > 80 ? `${s.slice(0, 77)}…` : s;
  } catch {
    return url;
  }
}
