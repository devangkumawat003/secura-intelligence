/**
 * Closed lists and screen words of the imports module. The preview states
 * mirror v_import_row.preview_state (migration 20261030170000).
 */
import { alikePercent } from "@/shared/ui/words";

export const IMPORT_PAGE_SIZE = 100;

export const PREVIEW_STATES = ["new", "matched", "review", "invalid", "unchecked", "added", "linked", "skipped"] as const;
export type PreviewState = (typeof PREVIEW_STATES)[number];

/** Filters on the preview: the open ones first, then done. */
export const PREVIEW_FILTERS = ["open", "new", "matched", "review", "invalid", "done"] as const;
export type PreviewFilter = (typeof PREVIEW_FILTERS)[number];

export const ROW_DECISIONS = ["new", "match", "skip"] as const;
export type RowDecision = (typeof ROW_DECISIONS)[number];

export const PREVIEW_FILTER_WORDS: Record<PreviewFilter, string> = {
  open: "Still to decide",
  new: "New",
  matched: "Matches an agency we have",
  review: "Needs a decision",
  invalid: "Invalid",
  done: "Done",
};

export const PREVIEW_STATE_WORDS: Record<PreviewState, { label: string; color: "positive" | "information" | "notice" | "negative" | "neutral" }> = {
  new: { label: "New", color: "information" },
  matched: { label: "Matches", color: "positive" },
  review: { label: "Needs a decision", color: "notice" },
  invalid: { label: "Invalid", color: "negative" },
  unchecked: { label: "Not checked yet", color: "neutral" },
  added: { label: "Added", color: "positive" },
  linked: { label: "Linked", color: "positive" },
  skipped: { label: "Skipped", color: "neutral" },
};

/** "strong match" (match-review words, never the raw score); an exact website or name says so instead. */
export function matchWords(kind: "domain" | "name" | "similar" | null, score: number | null): string {
  if (kind === "domain") return "same website";
  if (kind === "name") return "same name";
  if (score === null) return "";
  return alikePercent(score);
}

/** "Added 280 agencies, matched 20 existing, skipped 3." (parts with 0 left out). */
export function summaryWords(s: { added: number; linked: number; skipped: number; toReview?: number }): string {
  const n = (x: number) => x.toLocaleString("en-GB");
  const parts: string[] = [];
  if (s.added > 0) parts.push(`added ${n(s.added)} ${s.added === 1 ? "agency" : "agencies"}`);
  if (s.linked > 0) parts.push(`matched ${n(s.linked)} existing`);
  if (s.skipped > 0) parts.push(`skipped ${n(s.skipped)}`);
  if (s.toReview && s.toReview > 0) parts.push(`${n(s.toReview)} now ${s.toReview === 1 ? "needs" : "need"} a decision`);
  if (parts.length === 0) return "Nothing was changed.";
  const text = parts.join(", ");
  return `${text.charAt(0).toUpperCase()}${text.slice(1)}.`;
}

export const IMPORT_STATUS_WORDS: Record<"uploaded" | "mapped" | "previewed" | "approved" | "discarded", string> = {
  uploaded: "Checking",
  mapped: "Checking",
  previewed: "Waiting for decisions",
  approved: "Finished",
  discarded: "Thrown away",
};
