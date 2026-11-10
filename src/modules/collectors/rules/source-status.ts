// Settings › Data sources: one status per data source, computed from what the
// database knows (terms review, switch, last run, frequency). Pure, tested.

export const SOURCE_STATUSES = ["failing", "overdue", "needs_review", "not_synced", "active", "paused"] as const;
export type SourceStatus = (typeof SOURCE_STATUSES)[number];

const DAY = 86_400_000;
/** A sync counts as overdue one day after it was due (a scheduler that runs daily has had its chance). */
export const OVERDUE_GRACE_DAYS = 1;

export type SourceStatusInput = {
  termsReviewed: boolean;
  enabled: boolean;
  lastRunStatus: string | null;
  lastRunAt: string | null;
  cadenceDays: number;
};

/** When the next sync is due: last sync + frequency. Null when the source is off, not reviewed or never synced. */
export function nextSyncAt(s: SourceStatusInput): Date | null {
  if (!s.termsReviewed || !s.enabled || !s.lastRunAt) return null;
  return new Date(new Date(s.lastRunAt).getTime() + s.cadenceDays * DAY);
}

export function sourceStatus(s: SourceStatusInput, now: Date): SourceStatus {
  if (!s.termsReviewed) return "needs_review";
  if (!s.enabled) return "paused";
  if (s.lastRunStatus === "failed") return "failing";
  const next = nextSyncAt(s);
  if (!next) return "not_synced";
  if (now.getTime() > next.getTime() + OVERDUE_GRACE_DAYS * DAY) return "overdue";
  return "active";
}

/** A group (TED across countries) shows its most urgent member's status: the order of SOURCE_STATUSES. */
export function groupStatus(statuses: readonly SourceStatus[]): SourceStatus {
  for (const s of SOURCE_STATUSES) if (statuses.includes(s)) return s;
  return "paused";
}
