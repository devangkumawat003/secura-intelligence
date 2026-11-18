import "server-only";
import { withJob } from "@/shared/jobs";
import { selectAll } from "@/shared/paging";
import { DEFAULT_RADAR_PARAMS, dueOrder, inTrialFollowUp, isDue, newsWatchRuns, parseRadarParams, radarBand, watchCadenceDays, watchQueryLimit, type RadarBand, type RadarParams } from "../rules/radar";
import { jobDb, type Db } from "./db";
import { configureGap, isPaused, waitMs } from "./limiter";
import { runFeed, type FeedRunResult } from "./runner";

/**
 * The radar (owner decision 20, 12 Nov 2026): which feeds are due in each lane, in what order, and how many of
 * their searches run. An account's watches follow its current priority (Tier 1–2, a lead or a Verified DJI dock →
 * daily; Tier 3 → weekly; not scored → every two weeks), read fresh each time the list is built, so an account that
 * gets scored or finds a dock speeds up with no feed edits. An account whose Dock stage is Pilot is also searched
 * daily for a window after the pilot has likely ended (`trialFollowUp`, rule `inTrialFollowUp`).
 * Every run goes through `runFeed` (switches, cooldown,
 * lock, budgets, back-off). The worker (scripts/radar/worker.mts) only loops over these lists.
 */
export const RADAR_LANES = ["news", "web", "registers"] as const;
export type RadarLane = (typeof RADAR_LANES)[number];

export type DueFeed = {
  id: string;
  name: string;
  lane: RadarLane;
  band: RadarBand;
  lastRunAt: string | null;
  maxQueries: number | null;
  country: string | null;
  /** In its trial follow-up window (Dock stage Pilot, `trialFollowUp` params): searched daily as a priority account. */
  trialFollowUp?: boolean;
  /** The account an account watch searches for (null for country and register feeds). Read by the nightly data checks (S-local-65). */
  accountId?: string | null;
  /** Days between runs this feed is held to now (its band's cadence for account watches). */
  cadenceDays?: number;
  createdAt?: string;
  /** The feed's lane (`feed.lane`: register · news · agency_site); its switch is job `feed_<lane>`. */
  feedLane?: string;
};

export async function loadRadarParams(db: Db = jobDb()): Promise<RadarParams> {
  const now = new Date().toISOString();
  const { data } = await db.from("rule_version").select("params").eq("rule", "radar").eq("program", "dfr").lte("valid_from", now).or(`valid_to.is.null,valid_to.gt.${now}`).order("version", { ascending: false }).limit(1).maybeSingle();
  return data ? parseRadarParams(data.params) : DEFAULT_RADAR_PARAMS;
}

/** The shared pace for this process, from the rule. */
export function applyRadarPace(p: RadarParams): void {
  configureGap("google", p.googleGapMs);
  configureGap("firecrawl", Math.ceil(60_000 / p.firecrawlPerMinute));
}

function laneOf(kind: string): RadarLane | null {
  if (kind === "register") return "registers";
  if (kind === "site") return "web";
  if (kind === "account_watch" || kind === "topic" || kind === "feed_url") return "news";
  return null;
}

/** Every due feed, per lane, in work order. Accounts merged away or blocked with Never are skipped. */
export async function radarDueLists(p: RadarParams, opts: { country?: string | null } = {}, db: Db = jobDb()): Promise<Record<RadarLane, DueFeed[]>> {
  const now = new Date();
  const cc = opts.country?.toUpperCase() ?? null;
  const [feeds, accounts, tiers, docks, leads, blocks, pilots] = await Promise.all([
    selectAll(
      (from, to) => {
        let q = db.from("feed").select("id, name, kind, lane, account_id, country, cadence_days, last_run_at, cooldown_until, created_at").eq("enabled", true).neq("schedule", "manual");
        if (cc) q = q.eq("country", cc);
        return q.order("id").range(from, to);
      },
      // Two watches per account (news + web, owner decision 25) plus country and register feeds: well over 20,000.
      { what: "feeds", cap: 200_000 },
    ),
    selectAll((from, to) => db.from("account").select("id").is("merged_into_id", null).order("id").range(from, to), { what: "accounts", cap: 200_000 }),
    selectAll((from, to) => db.from("account_dfr_profile").select("account_id, tier").not("tier", "is", null).order("account_id").range(from, to), { what: "tiers", cap: 200_000 }),
    // Paged (PostgREST returns at most 1,000 rows a request): a cut list would silently drop blocks or the priority band.
    selectAll((from, to) => db.from("v_dfr_account_profile").select("account_id").eq("dji_dock_proven", true).order("account_id").range(from, to), { what: "Verified DJI docks" }),
    selectAll((from, to) => db.from("lead").select("account_id").is("disqualified_at", null).order("id").range(from, to), { what: "leads" }),
    selectAll(
      (from, to) => db.from("block_list").select("account_id").eq("target_kind", "account").eq("strength", "never").is("undone_at", null).order("id").range(from, to),
      { what: "Never blocks" },
    ),
    // Trial follow-up: accounts whose Dock stage is Pilot, with the date of their newest Pilot fact (stated, else seen).
    selectAll(
      (from, to) => db.from("v_dfr_account_profile").select("account_id, dock_stage_event_date").eq("dock_stage", "pilot").order("account_id").range(from, to),
      { what: "pilots" },
    ),
  ]);
  const live = new Set(accounts.map((a) => a.id));
  for (const b of blocks) if (b.account_id) live.delete(b.account_id);
  const tierOf = new Map(tiers.map((t) => [t.account_id, t.tier]));
  const dock = new Set(docks.map((d) => d.account_id));
  const lead = new Set(leads.map((l) => l.account_id));
  const pilotDate = new Map(pilots.filter((r) => r.account_id).map((r) => [r.account_id as string, r.dock_stage_event_date]));

  const out: Record<RadarLane, DueFeed[]> = { news: [], web: [], registers: [] };
  for (const f of feeds) {
    const lane = laneOf(f.kind);
    if (!lane) continue;
    let band: RadarBand = "priority";
    let cadence = f.kind === "register" ? Math.min(f.cadence_days, p.countryCadenceDays) : f.cadence_days;
    let maxQueries: number | null = null;
    let trialFollowUp = false;
    if (f.account_id && (f.kind === "account_watch" || f.kind === "site")) {
      if (!live.has(f.account_id)) continue;
      band = radarBand({ tier: tierOf.get(f.account_id) ?? null, djiDockVerified: dock.has(f.account_id), lead: lead.has(f.account_id) });
      // A pilot that has likely ended: search the account like a priority account for the follow-up window.
      trialFollowUp = pilotDate.has(f.account_id) && inTrialFollowUp({ dockStage: "pilot", stageDate: pilotDate.get(f.account_id) ?? null }, now, p);
      if (trialFollowUp) band = "priority";
      // Bands not in newsWatchBands skip their news watch (since owner decision 25 every band runs).
      if (f.kind === "account_watch" && !newsWatchRuns(band, p)) continue;
      cadence = trialFollowUp ? Math.min(watchCadenceDays(band, p), p.trialFollowUp.cadenceDays) : watchCadenceDays(band, p);
      maxQueries = watchQueryLimit(band, p);
    }
    if (!isDue({ lastRunAt: f.last_run_at, cadenceDays: cadence, cooldownUntil: f.cooldown_until }, now)) continue;
    out[lane].push({ id: f.id, name: f.name, lane, band, lastRunAt: f.last_run_at, maxQueries, country: f.country, accountId: f.account_id, cadenceDays: cadence, createdAt: f.created_at, feedLane: f.lane, ...(trialFollowUp ? { trialFollowUp } : {}) });
  }
  return { news: dueOrder(out.news), web: dueOrder(out.web), registers: dueOrder(out.registers) };
}

/**
 * How long a lane should wait before its next run because its search provider is paused after a 429 (0 = go). The web
 * lane needs Firecrawl; the news lane needs Google News or, while Google is paused, Firecrawl news. Starting runs while
 * both are paused only fails them (12 Nov 2026: four Belgian watches in a row).
 */
export function laneWaitMs(lane: RadarLane): number {
  if (lane === "web") return isPaused("firecrawl") ? waitMs("firecrawl") : 0;
  if (lane === "news") return isPaused("google") && isPaused("firecrawl") ? Math.min(waitMs("google"), waitMs("firecrawl")) : 0;
  return 0;
}

/** One radar run of one feed. Pages are not read by the AI at save time: the worker's reading lane reads them. */
export function runRadarFeed(item: DueFeed, p: RadarParams, db: Db = jobDb()): Promise<FeedRunResult> {
  return runFeed(item.id, "job", db, { maxQueries: item.maxQueries, webResults: p.webResults, autoRead: false, newsItemsPerQuery: p.newsItemsPerQuery, firstRunDays: p.firstRunDays });
}

export const RADAR_JOB = "radar";

/** A heartbeat row in job_run (job "radar"): when the worker last ran, and what it did since the last beat. */
export async function radarHeartbeat(stats: { runs: number; saved: number; note: string }, db: Db = jobDb()): Promise<void> {
  // withJob: a switched-off 'radar' job (outcome 'disabled') writes its skipped row and nothing else.
  const r = await withJob(db, RADAR_JOB, async () => stats, { staleMinutes: 10, summary: (s) => ({ rowsIn: s.runs, rowsOut: s.saved, note: s.note || undefined }) });
  if (r.outcome === "failed") throw new Error(r.message);
}

export type ScheduledJobsView = {
  /** The worker's last heartbeat, and whether it counts as running (a beat in the last 15 minutes). */
  lastBeatAt: string | null;
  running: boolean;
  lastNote: string | null;
  /** Feed runs and pages saved since midnight (UTC), per lane. */
  today: Record<RadarLane, { runs: number; saved: number; failed: number }>;
  /** Accounts whose news watch ran in the last 14 days, of all watched accounts. */
  accountsSearched: number;
  accountsWatched: number;
  failing: number;
};

/**
 * The Scheduled jobs card (Settings › Research sources): is the radar running, what did it do today, how far through
 * the two-week round of accounts it is. Reads job_run and feed only.
 */
export async function getScheduledJobs(db: Db): Promise<ScheduledJobsView> {
  const midnight = new Date();
  midnight.setUTCHours(0, 0, 0, 0);
  const since14 = new Date(Date.now() - 14 * 86_400_000).toISOString();
  const [beat, feeds, runs] = await Promise.all([
    db.from("job_run").select("started_at, error").eq("job", RADAR_JOB).order("started_at", { ascending: false }).limit(1).maybeSingle(),
    selectAll((from, to) => db.from("feed").select("id, kind, last_run_at, failing_since").in("kind", ["account_watch", "site", "topic", "feed_url", "register"]).eq("enabled", true).neq("schedule", "manual").order("id").range(from, to), { what: "feeds", cap: 200_000 }),
    selectAll((from, to) => db.from("job_run").select("feed_id, status, rows_out").not("feed_id", "is", null).gte("started_at", midnight.toISOString()).order("id").range(from, to), { what: "runs" }),
  ]);
  const laneById = new Map(feeds.map((f) => [f.id, laneOf(f.kind)]));
  const today: ScheduledJobsView["today"] = { news: { runs: 0, saved: 0, failed: 0 }, web: { runs: 0, saved: 0, failed: 0 }, registers: { runs: 0, saved: 0, failed: 0 } };
  for (const r of runs) {
    const lane = r.feed_id ? laneById.get(r.feed_id) : null;
    if (!lane || r.status === "skipped" || r.status === "running") continue;
    today[lane].runs += 1;
    today[lane].saved += r.rows_out ?? 0;
    if (r.status === "failed") today[lane].failed += 1;
  }
  const watches = feeds.filter((f) => f.kind === "account_watch");
  const lastBeatAt = beat.data?.started_at ?? null;
  return {
    lastBeatAt,
    running: !!lastBeatAt && Date.now() - new Date(lastBeatAt).getTime() < 15 * 60_000 && !/^stopped/.test(beat.data?.error ?? ""),
    lastNote: beat.data?.error ?? null,
    today,
    accountsSearched: watches.filter((f) => f.last_run_at && f.last_run_at >= since14).length,
    accountsWatched: watches.length,
    failing: feeds.filter((f) => f.failing_since).length,
  };
}
