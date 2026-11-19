/**
 * Which accounts (or pending names) one Auto-accept run looks at (remediation plan Phase 7, S-local-89), pure.
 *
 * Before: every run took the 25 accounts with the oldest open AI suggestion. Suggestions the job skips stay open, so
 * the same accounts kept the front of the list and from the third run on nothing was accepted (the preview of
 * 19 Nov 2026: 25 of 955 accounts ever reached, 0 of 374 linkable names). Now each run records what it looked at
 * (`auto_accept_look`: when, and the newest open suggestion it saw), and the next run takes:
 *   1. subjects it never looked at, or that have a suggestion newer than the one it saw, oldest open suggestion first
 *      (the old order, for these);
 *   2. then the rest, the longest since it looked first (a verdict or an accepted fact may have changed since).
 * So an account the job could not act on goes to the back until it has a newer suggestion, and the job moves on.
 */

export type QueueCandidate = {
  id: string;
  /** created_at of its oldest open suggestion. */
  oldestOpenAt: string;
  /** created_at of its newest open suggestion. */
  newestOpenAt: string;
  /** When the job last looked at it, and the newest suggestion it saw then (null: never looked). */
  lookedAt: string | null;
  newestSeenAt: string | null;
};

const ms = (iso: string | null) => {
  const t = iso ? Date.parse(iso) : NaN;
  return Number.isFinite(t) ? t : null;
};

/** True when the job has not looked at it since its newest open suggestion arrived. */
export function isFresh(c: QueueCandidate): boolean {
  const looked = ms(c.lookedAt);
  if (looked === null) return true;
  const seen = ms(c.newestSeenAt);
  const newest = ms(c.newestOpenAt);
  return newest !== null && (seen === null || newest > seen);
}

const byId = (a: QueueCandidate, b: QueueCandidate) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0);
const byTime = (a: string | null, b: string | null) => (ms(a) ?? 0) - (ms(b) ?? 0);

/**
 * The ids one run looks at, in order: `first` (accounts a name was just linked to) and then the rotation above,
 * without repeats, at most `limit`.
 */
export function rotationOrder(candidates: readonly QueueCandidate[], limit: number, first: readonly string[] = []): string[] {
  const fresh = candidates.filter(isFresh).sort((a, b) => byTime(a.oldestOpenAt, b.oldestOpenAt) || byId(a, b));
  const stale = candidates.filter((c) => !isFresh(c)).sort((a, b) => byTime(a.lookedAt, b.lookedAt) || byTime(a.oldestOpenAt, b.oldestOpenAt) || byId(a, b));
  const out: string[] = [];
  for (const id of [...first, ...fresh.map((c) => c.id), ...stale.map((c) => c.id)]) {
    if (out.length >= Math.max(0, limit)) break;
    if (!out.includes(id)) out.push(id);
  }
  return out;
}

export type LookOutcome = "acted" | "nothing" | "failed";

/** What a run records for one subject it looked at: when, and the newest open suggestion it saw. */
export type Look = { id: string; newestSeenAt: string | null; outcome: LookOutcome };
