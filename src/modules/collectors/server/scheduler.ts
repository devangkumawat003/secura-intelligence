import "server-only";
import { selectAll } from "@/shared/paging";
import { jobDb } from "./db";
import { runFeed, type FeedRunResult } from "./runner";

/**
 * The scheduler (design › The four lanes): runs every enabled feed whose
 * cadence is due, oldest first, up to `limit` per call, one after the other
 * (Google rate limits). Each feed takes its own switches, lock and budget.
 */
export async function runDueFeeds(opts: { limit?: number; trigger: "job" | "ui" }): Promise<{ due: number; results: FeedRunResult[] }> {
  const db = jobDb();
  const data = await selectAll((from, to) => db.from("feed").select("id, cadence_days, last_run_at, cooldown_until").eq("enabled", true).order("id").range(from, to), { what: "feeds" });
  const now = Date.now();
  const due = (data ?? [])
    .filter((f) => (!f.last_run_at || new Date(f.last_run_at).getTime() + f.cadence_days * 86_400_000 <= now) && (!f.cooldown_until || new Date(f.cooldown_until).getTime() <= now))
    .sort((a, b) => (a.last_run_at ?? "").localeCompare(b.last_run_at ?? ""));
  const results: FeedRunResult[] = [];
  for (const f of due.slice(0, opts.limit ?? 25)) results.push(await runFeed(f.id, opts.trigger, db));
  return { due: due.length, results };
}
