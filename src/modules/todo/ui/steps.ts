/**
 * The To do page, account-first (P6d), with its screen words (plain English:
 * no rule numbers, FR ids or phase names). Pure and client-safe.
 *
 * Top to bottom: Agencies with changes → New agencies → Unassigned pages →
 * Came back (only while something waits) → "All items" (collapsed: the old
 * ① Read new pages ② Match names ③ Check facts, for power use).
 */
import type { NavCounts } from "@/shared/nav-counts";

/** The top sections, in order. */
export type TodoSectionId = "agencies" | "new-agencies" | "unassigned" | "came-back";
/** The numbered steps inside "All items". */
export type TodoStepId = "read" | "match" | "check";

export type TodoStep = {
  id: TodoSectionId | TodoStepId;
  /** Shown in the numbered circle (steps inside "All items" only). */
  number?: number;
  title: string;
  about: string;
  /** Which nav_counts() field holds this queue's size (null: the section counts itself). */
  countKey: keyof NavCounts | null;
  /** Shown only while something waits in it (Came back). */
  onlyWhenWaiting?: boolean;
};

export const TODO_SECTIONS: readonly (TodoStep & { id: TodoSectionId })[] = [
  {
    id: "agencies",
    title: "Agencies with changes",
    about: "New answers wait on these agencies. Open one to check its changes in one go.",
    countKey: "review",
  },
  {
    id: "new-agencies",
    title: "New agencies",
    about: "Names of organisations we don't have yet. Add them, match them, or set them aside.",
    countKey: null,
  },
  {
    id: "unassigned",
    title: "Unassigned pages",
    about: "Saved pages that no agency is matched on yet. Open one and mark the agency in it.",
    countKey: null,
  },
  {
    id: "came-back",
    title: "Came back",
    about: "Things you blocked turned up again. Keep them blocked, let them through this once, or unblock them.",
    countKey: "cameBack",
    onlyWhenWaiting: true,
  },
];

export const TODO_STEPS: readonly (TodoStep & { id: TodoStepId; countKey: keyof NavCounts })[] = [
  {
    id: "read",
    number: 1,
    title: "Read new pages",
    about: "Highlight the agency, the people and the facts in each one.",
    countKey: "unread",
  },
  {
    id: "match",
    number: 2,
    title: "Match names",
    about: "Tell us which agency or person each name is.",
    countKey: "resolve",
  },
  {
    id: "check",
    number: 3,
    title: "Check facts",
    about: "Make sure each fact is proven and someone owns it.",
    countKey: "signals",
  },
];

export const TODO_INTRO = "Start with the agencies that have changes, then add new agencies and place the pages no agency is matched on.";

export const ALL_ITEMS = {
  id: "all",
  title: "All items",
  about: "Every page, name and fact waiting, one by one: read new pages, match names, check facts.",
} as const;

/** Cards per section on the inbox; "Show all" raises one section to TODO_FULL_LIMIT. */
export const TODO_PREVIEW_LIMIT = 5;
export const TODO_FULL_LIMIT = 50;

/** How one section is drawn: a short preview, everything, or just its heading. */
export type TodoStepMode = "preview" | "all" | "collapsed";

/** `?show=` values: a top section, a step inside All items, or "all" (open All items). */
export type TodoShow = TodoSectionId | TodoStepId | "all";

const SHOW_IDS = new Set<string>([...TODO_SECTIONS.map((s) => s.id), ...TODO_STEPS.map((s) => s.id), ALL_ITEMS.id]);
const STEP_IDS = new Set<string>(TODO_STEPS.map((s) => s.id));

/** `?show=…` → what to expand; anything else → none. */
export function parseShow(value: string | string[] | undefined): TodoShow | null {
  const raw = Array.isArray(value) ? value[0] : value;
  return raw !== undefined && SHOW_IDS.has(raw) ? (raw as TodoShow) : null;
}

/** Is "All items" open? Yes for `?show=all` and for any of its steps. */
export function allItemsOpen(show: TodoShow | null): boolean {
  return show === "all" || (show !== null && STEP_IDS.has(show));
}

/**
 * A top section: preview unless it is the one shown in full. A step inside
 * All items: preview when All items is opened as a whole, in full when it is
 * the one asked for, else just its heading.
 */
export function stepMode(id: TodoSectionId | TodoStepId, show: TodoShow | null): TodoStepMode {
  if (STEP_IDS.has(id)) {
    if (show === "all") return "preview";
    return show === id ? "all" : "collapsed";
  }
  return show === id ? "all" : "preview";
}

export function stepLimit(mode: TodoStepMode): number {
  return mode === "all" ? TODO_FULL_LIMIT : TODO_PREVIEW_LIMIT;
}

/** Is this section drawn at all? Came back hides itself when nothing waits. */
export function stepVisible(step: TodoStep, counts: NavCounts): boolean {
  return !step.onlyWhenWaiting || (step.countKey !== null && counts[step.countKey] > 0);
}

/** Everything waiting: agency answers, the three queues and what came back (also the menu badge). */
export function todoTotal(counts: NavCounts): number {
  return counts.review + counts.unread + counts.resolve + counts.signals + counts.cameBack;
}

/** One agency with answers waiting (from the review queue). */
export type ReviewQueueRow = {
  accountId: string;
  name: string;
  country: string | null;
  openAnswers: number;
  /** Answers about docks or stage: they could change whether it is a lead. */
  leadAnswers: number;
  /** Answers the second check doubts. */
  flaggedAnswers: number;
  oldestAt: string;
};

/** Agencies with changes, ranked: could change the lead first, then most doubted, then oldest. */
export function compareReviewRows(a: ReviewQueueRow, b: ReviewQueueRow): number {
  return (
    b.leadAnswers - a.leadAnswers ||
    b.flaggedAnswers - a.flaggedAnswers ||
    a.oldestAt.localeCompare(b.oldestAt) ||
    a.name.localeCompare(b.name)
  );
}

export function rankReviewQueue(rows: readonly ReviewQueueRow[]): ReviewQueueRow[] {
  return [...rows].sort(compareReviewRows);
}
