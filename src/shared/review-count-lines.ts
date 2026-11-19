import { REVIEW_COUNT_WORDS as W } from "@/shared/ui/words-review-counts";

/**
 * What is pending review, one number per Review queue tab, each in its own unit (S-local-80, remediation plan
 * Phase 5 item 5). Pure: the sidebar badge, the bell, the tabs and the Dashboard all derive their numbers here,
 * so they agree for one Scope country.
 */
export type ReviewTabKey = "suggestions" | "auto" | "match" | "errors" | "cameBack" | "events";

/** Tabs whose count is part of the badge, in the Review queue's tab order. */
export const REVIEW_WAITING_TABS: readonly ReviewTabKey[] = ["suggestions", "auto", "match", "errors", "cameBack", "events"];

export const REVIEW_TAB_HREF: Record<ReviewTabKey, string> = {
  suggestions: "/review",
  auto: "/review?tab=auto",
  match: "/review?tab=match",
  errors: "/review?tab=errors",
  cameBack: "/review?tab=came-back",
  events: "/review?tab=events",
};

export type ReviewTabCounts = Record<ReviewTabKey, number>;

export type ReviewCounts =
  | { ok: true; country: string | null; tabs: ReviewTabCounts; suggestions: number; countedAt: string }
  | { ok: false; country: string | null; message: string };

/** The badge number: the sum of the waiting tabs' counts (each tab's own unit; the tabs show the same numbers). */
export function reviewWaitingTotal(tabs: ReviewTabCounts): number {
  return REVIEW_WAITING_TABS.reduce((sum, k) => sum + tabs[k], 0);
}

/** One line per tab with something pending, in tab order: the number with its unit and where it opens. */
export function reviewCountLines(tabs: ReviewTabCounts): Array<{ tab: ReviewTabKey; text: string; href: string }> {
  return REVIEW_WAITING_TABS.filter((k) => tabs[k] > 0).map((k) => ({ tab: k, text: W.units[k](tabs[k]), href: REVIEW_TAB_HREF[k] }));
}

/** "1,422 accounts with AI suggestions, 4,107 names to match and 272 unreadable pages." or "Nothing pending review." */
export function reviewCountSentence(tabs: ReviewTabCounts): string {
  const parts = reviewCountLines(tabs).map((l) => l.text);
  if (parts.length === 0) return W.nothingPending;
  const last = parts.pop() as string; // parts had at least one element
  return `${parts.length ? `${parts.join(", ")} and ` : ""}${last}.`;
}

/** The sidebar badge: a number, or "error" when the counts could not be read (never a silent 0). */
export function reviewBadge(c: ReviewCounts): { value: number | "error"; label: string } {
  if (!c.ok) return { value: "error", label: W.couldNotCount };
  const total = reviewWaitingTotal(c.tabs);
  return { value: total, label: W.badgeLabel(reviewCountLines(c.tabs).map((l) => l.text)) };
}
