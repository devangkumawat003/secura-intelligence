import type { RssItem } from "./google-news";

/**
 * Where a feed's next run reads from (remediation plan Phase 4 item 1, S-local-73): "a failed or capped search must not
 * move its 'last run' date forward, so nothing is skipped for good". Pure; table-tested in `cursor.test.ts`.
 *
 * Before, every run looked back to `last_run_at` (less two days) and every finished run set `last_run_at = now()`:
 * a 14-day watch whose run failed once (a Google 400, a timeout) next read only two days back and lost ~12 days, and a
 * run stopped by a cap (25 items per search, 10 new pages per run…) never saw the rest.
 *
 * Now `feed.read_from` is the publish time the next run reads from. `last_run_at` stays the schedule clock (when the
 * feed is due); `read_from` is the data cursor:
 * - a clean run that saw everything moves it to the run's start less the overlap (late-indexed stories);
 * - a failed run leaves it where it was (pinned at the window this run tried);
 * - a news run that stopped part-way moves it only to the newest item time fully processed: items are opened oldest
 *   first, so everything before that time is done, and the next run resumes there (no overlap, or the overlap's items,
 *   already saved, would fill the slots again and the cursor would never move);
 * - other feeds (registers, newsroom feeds, web searches) cannot resume inside a result list, so a capped run leaves it
 *   where it was; the next run reads the same window again, and pages already saved cost no page budget (`known`).
 * A feed with no `read_from` yet (before S-local-73) reads from `last_run_at` less the overlap, as before.
 */
export const NEWS_OVERLAP_DAYS = 2;
/** Registers looked back one extra day (`daysSinceLastRun + 1`); kept. */
export const REGISTER_OVERLAP_DAYS = 1;
const DAY_MS = 86_400_000;

export type CursorFeed = { readFrom: string | null; lastRunAt: string | null };

/** The publish time this run reads from: the cursor, else the last run less the overlap, else `firstRunDays` back. */
export function readFromFor(feed: CursorFeed, now: Date, opts: { firstRunDays: number; overlapDays: number }): Date {
  if (feed.readFrom) return new Date(feed.readFrom);
  if (feed.lastRunAt) return new Date(new Date(feed.lastRunAt).getTime() - opts.overlapDays * DAY_MS);
  return new Date(now.getTime() - opts.firstRunDays * DAY_MS);
}

/** Whole days from `since` to `now` (at least 1): the look-back a register adapter is asked for. */
export const lookbackDays = (since: Date, now: Date) => Math.max(1, Math.ceil((now.getTime() - since.getTime()) / DAY_MS));

export type NewsPlan = {
  /** Items to open, oldest first; undated items last. */
  open: RssItem[];
  /** True when `open` is the whole window (nothing left for a later run). */
  complete: boolean;
  /** When not complete: where the next run resumes (the newest publish time in `open`). */
  resumeFrom: string | null;
};

const t = (iso: string) => new Date(iso).getTime();

/**
 * Which items of one search a run opens. The window is every item published at or after `since`, plus every undated
 * item (an undated item cannot be placed, so it is kept with every run's window, not only the first run's; known pages
 * cost no page budget). At most `max`: oldest first, so a capped search resumes where it stopped. `max` null = all.
 */
export function planNewsItems(items: readonly RssItem[], opts: { since: Date; max: number | null }): NewsPlan {
  const since = opts.since.getTime();
  const dated = items.filter((it) => it.publishedAt && !Number.isNaN(t(it.publishedAt)) && t(it.publishedAt) >= since).sort((a, b) => t(a.publishedAt ?? "") - t(b.publishedAt ?? ""));
  const undated = items.filter((it) => !it.publishedAt || Number.isNaN(t(it.publishedAt)));
  const window = [...dated, ...undated];
  if (opts.max === null || window.length <= opts.max) return { open: window, complete: true, resumeFrom: null };
  const open = window.slice(0, opts.max);
  const lastDated = [...open].reverse().find((it) => it.publishedAt && !Number.isNaN(t(it.publishedAt)));
  // More than `max` items at the very same second as `since` would never move the cursor: step one second past it.
  const resume = lastDated?.publishedAt && t(lastDated.publishedAt) > since ? t(lastDated.publishedAt) : since + 1000;
  return { open, complete: false, resumeFrom: new Date(resume).toISOString() };
}

/** How far one search of a news run got. */
export type QueryCoverage = { kind: "complete" } | { kind: "resume"; from: string } | { kind: "not_run" };

/**
 * One search's coverage after its items were opened: `done` items of `plan.open` were processed (all of them unless
 * the run stopped part-way). A search stopped part-way resumes from the newest dated item it finished.
 */
export function queryCoverage(plan: NewsPlan, done: number): QueryCoverage {
  if (done >= plan.open.length) return plan.complete ? { kind: "complete" } : { kind: "resume", from: plan.resumeFrom ?? new Date(0).toISOString() };
  const finished = plan.open.slice(0, done).reverse().find((it) => it.publishedAt && !Number.isNaN(t(it.publishedAt)));
  return finished?.publishedAt ? { kind: "resume", from: new Date(t(finished.publishedAt)).toISOString() } : { kind: "not_run" };
}

/**
 * The feed's `read_from` after a run. `since` is where this run read from (`readFromFor`), `runStart` when it started.
 * - failed → `since` (unchanged: the next run tries the same window again);
 * - news (`queries` given) → the earliest point any search must resume from: complete → run start less the overlap,
 *   resume → its point, not run (the run stopped before it) → `since`;
 * - other feeds: capped → `since`; clean → run start less the overlap.
 * Never earlier than `since`, never later than the run start less the overlap.
 */
export function nextReadFrom(input: { failed: boolean; capped: boolean; since: Date; runStart: Date; overlapDays: number; queries?: readonly QueryCoverage[] }): Date {
  const full = input.runStart.getTime() - input.overlapDays * DAY_MS;
  const since = input.since.getTime();
  const clamp = (ms: number) => new Date(Math.max(since, Math.min(full, ms)));
  if (input.failed) return new Date(since);
  if (input.queries && input.queries.length > 0) {
    const points = input.queries.map((q) => (q.kind === "complete" ? full : q.kind === "resume" ? t(q.from) : since));
    return clamp(Math.min(...points));
  }
  return input.capped ? new Date(since) : clamp(full);
}

/** Recency for a repeat web search (Firecrawl `tbs`): the past month while the cursor is within a month, else the past year, first run none. */
export function webRecency(feed: CursorFeed, now: Date): "month" | true | undefined {
  if (!feed.readFrom && !feed.lastRunAt) return undefined;
  const since = readFromFor(feed, now, { firstRunDays: 365, overlapDays: NEWS_OVERLAP_DAYS });
  return now.getTime() - since.getTime() <= 30 * DAY_MS ? "month" : true;
}
