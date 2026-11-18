/**
 * Back-off and alerts when a site blocks us (pattern ported from Dock Radar
 * `src/server/latestArticlesScheduler.ts` LinkedIn back-off + `src/lib/linkedin-failure.ts`).
 *
 * After each collector run for one source, the runner calls `nextBackoffState` with the
 * stored state and what the run did, stores the new state (in `job_run`, P9), sends the
 * alert if there is one, and skips the next run while `skip` is true.
 *
 * - A failure whose reasons look like a restriction (rate limit, captcha, login wall…) adds
 *   a strike and starts a cooldown of min(24 · 2^(strikes−1), 168) hours: 24 h, 48 h, 96 h…
 *   capped at one week. Hammering a site that is limiting us only extends the block (NFR-6).
 * - Alerts: on the first failure of a streak, again every 7 days while it keeps failing, and
 *   always on a restriction. A broken collector must never go quiet.
 *
 * Fixes vs Dock Radar:
 * - A run skipped because of the cooldown changes NOTHING. Dock Radar treated the skipped
 *   lane as "no failures", which reset the strikes, so the cooldown never escalated past 24 h.
 * - EVERY failure reason is checked for restriction markers, not only the first one.
 * - Only a clean run clears the streak, the strikes and the cooldown. A plain (non-restriction)
 *   failure keeps the strikes, so a restriction after it still escalates.
 * - A run stopped by our own provider quota (Google News or Firecrawl answering 429 to every
 *   caller, e.g. a research sweep running beside the radar) says nothing about THIS source:
 *   no strike, no cooldown, no alert; the provider is paused process-wide instead (limiter.ts).
 *   Found 12 Nov 2026: such 429s put Belgian watches on 24 h cooldowns.
 *
 * Pure: no I/O; the clock is passed in as `now`.
 */

export interface BackoffState {
  /** Consecutive restriction strikes since the last clean run. */
  strikes: number;
  /** ISO time until which runs are skipped; null = not cooling down. */
  cooldownUntil: string | null;
  /** ISO time of the first failed run in the current streak; null = healthy. */
  failingSince: string | null;
  /** ISO time of the last alert sent in this streak. */
  lastAlertAt: string | null;
  /** Failure reasons of the last failed run. */
  lastReasons: string[];
}

export type BackoffRun =
  | { kind: "clean" }
  | { kind: "failed"; reasons: string[] }
  /** Stopped by our own Google News / Firecrawl quota, not by the source: only the reasons are kept. */
  | { kind: "provider_limit"; reasons: string[] }
  | { kind: "skipped_cooldown" };

export interface BackoffAlert {
  reason: string;
  /** Whole days since the streak started (0 on the first failure). */
  failingForDays: number;
  guidance: string;
}

export interface BackoffResult {
  state: BackoffState;
  alert: BackoffAlert | null;
  /** True while the next run should be skipped (cooldown still running at `now`). */
  skip: boolean;
}

export const INITIAL_BACKOFF_STATE: BackoffState = {
  strikes: 0,
  cooldownUntil: null,
  failingSince: null,
  lastAlertAt: null,
  lastReasons: [],
};

export const COOLDOWN_BASE_HOURS = 24;
export const COOLDOWN_MAX_HOURS = 168;
export const REALERT_DAYS = 7;

/** Matched against each failure reason, lower-cased with `_` and `-` read as spaces. */
export const RESTRICTION_MARKERS = [
  "429",
  "too many requests",
  "rate limit",
  "restricted",
  "temporarily blocked",
  "checkpoint",
  "captcha",
  "login wall",
  "auth wall",
  "authwall",
  "access denied",
  "403 forbidden",
  // Our own messages say "answered HTTP 403" (google-news.ts, firecrawl.ts), which "403 forbidden" never matched
  // (remediation plan Phase 4, 19 Nov 2026).
  "http 403",
  // Google News answers 503 with its "unusual traffic" page when it blocks an address (12 Nov 2026).
  "unusual traffic",
] as const;

const HOUR_MS = 3_600_000;
const DAY_MS = 86_400_000;

/** "LOGIN_WALL" and "rate-limit" match as reliably as "login wall" and "rate limit". */
function normReason(reason: string): string {
  return reason.toLowerCase().replace(/[_-]+/g, " ").replace(/\s+/g, " ").trim();
}

export function isRestriction(reasons: readonly string[]): boolean {
  return reasons.some((r) => {
    const n = normReason(r);
    return RESTRICTION_MARKERS.some((m) => n.includes(m));
  });
}

/** 24 h, 48 h, 96 h… capped at 168 h. `strikes` is 1-based. */
export function cooldownHours(strikes: number): number {
  return Math.min(COOLDOWN_BASE_HOURS * 2 ** Math.max(0, strikes - 1), COOLDOWN_MAX_HOURS);
}

function coolingDown(state: BackoffState, now: Date): boolean {
  return state.cooldownUntil !== null && Date.parse(state.cooldownUntil) > now.getTime();
}

function guidanceFor(restricted: boolean, cooldownUntil: string | null): string {
  if (restricted) {
    return (
      `The site is limiting or blocking us. Runs for this source are paused until ${cooldownUntil ?? "the cooldown ends"}. ` +
      "Do not raise the rate or work around the block; check the site's terms before switching it back on."
    );
  }
  return "The collector failed for this source. Check the run log; pages already saved are not affected.";
}

export function nextBackoffState(state: BackoffState, run: BackoffRun, now: Date): BackoffResult {
  if (run.kind === "skipped_cooldown") {
    // Nothing was tried, so nothing was learned: the state stays exactly as it was.
    return { state, alert: null, skip: coolingDown(state, now) };
  }

  if (run.kind === "clean") {
    return { state: { ...INITIAL_BACKOFF_STATE, lastReasons: [] }, alert: null, skip: false };
  }

  if (run.kind === "provider_limit") {
    // Not the source's fault: keep strikes, cooldown and streak as they were; remember why for the run log.
    const next = { ...state, lastReasons: run.reasons.length ? [...run.reasons] : ["provider limit"] };
    return { state: next, alert: null, skip: coolingDown(next, now) };
  }

  const reasons = run.reasons.length ? [...run.reasons] : ["unknown failure"];
  const nowIso = now.toISOString();
  const restricted = isRestriction(reasons);
  const firstFailure = state.failingSince === null;
  const failingSince = state.failingSince ?? nowIso;

  let strikes = state.strikes;
  let cooldownUntil = state.cooldownUntil;
  if (restricted) {
    strikes += 1;
    cooldownUntil = new Date(now.getTime() + cooldownHours(strikes) * HOUR_MS).toISOString();
  }

  const sinceAlert = state.lastAlertAt === null ? Infinity : now.getTime() - Date.parse(state.lastAlertAt);
  const sendAlert = restricted || firstFailure || sinceAlert >= REALERT_DAYS * DAY_MS;

  const next: BackoffState = {
    strikes,
    cooldownUntil,
    failingSince,
    lastAlertAt: sendAlert ? nowIso : state.lastAlertAt,
    lastReasons: reasons,
  };

  const alert: BackoffAlert | null = sendAlert
    ? {
        reason: reasons.join("; "),
        failingForDays: Math.max(0, Math.floor((now.getTime() - Date.parse(failingSince)) / DAY_MS)),
        guidance: guidanceFor(restricted, cooldownUntil),
      }
    : null;

  return { state: next, alert, skip: coolingDown(next, now) };
}
