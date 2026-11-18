// Job checks (S-local-61, FR-CHAMP-6, rule 9.12). Twin of SQL public.stamp_job_check:
// a check from a fact is dated by its newest supporting page (else its event date), a
// check without a fact is dated today, and a check never moves the date backwards.

export type JobCheckInput = {
  /** Newest supporting page's publish date of the fact (YYYY-MM-DD), when checking from a fact. */
  pageDate?: string | null;
  /** The fact's event date (YYYY-MM-DD), the fallback. */
  eventDate?: string | null;
  /** True when a person checked the job today (no fact). */
  checkedToday?: boolean;
  /** The job's current last_verified_at (ISO). */
  current: string | null;
  now: Date;
};

/** The new last_verified_at (ISO), or null when the fact has no date. */
export function jobCheckDate(input: JobCheckInput): string | null {
  let at: Date;
  if (input.checkedToday) at = input.now;
  else {
    const day = input.pageDate ?? input.eventDate ?? null;
    if (!day) return null;
    at = new Date(`${day}T00:00:00Z`);
    if (at.getTime() > input.now.getTime()) at = input.now;
  }
  const cur = input.current ? new Date(input.current) : null;
  return (cur && cur.getTime() >= at.getTime() ? cur : at).toISOString();
}

/** Whether a job check still counts for a lead (rule_version 'recheck' employmentMonths, default 12). */
export function jobCheckCounts(lastVerifiedAt: string | null, now: Date, months = 12): boolean {
  if (!lastVerifiedAt) return false;
  const cutoff = new Date(now);
  cutoff.setUTCMonth(cutoff.getUTCMonth() - months);
  return new Date(lastVerifiedAt).getTime() >= cutoff.getTime();
}
