import "server-only";
import { listAccountsWithPendingBatches } from "@/modules/accounts/server";
import { getScheduledJobs } from "@/modules/collectors/server";
import { getAiSettings } from "@/modules/extraction/server";
import { requireUser } from "@/shared/auth/session";
import { MAX_ROWS } from "@/shared/paging";
import { createClient } from "@/shared/supabase/server";
import { V8_JOBS_WORDS, type JobCardKey } from "@/shared/ui/words-v8-jobs";
import { JOBS, cardForFeed, type JobDef, type JobSource, type JobStage } from "./jobs-catalog";

/**
 * Settings › Jobs data (V8 board V8_Jobs): one card per entry of `JOBS`, read from `job_run`, `job_switch`,
 * `ai_switch` and `ai_run` (feed runs joined to `feed` for their lane). Read-only; the person's client, so RLS
 * decides. A number the database does not record is left out, never filled in.
 */
type Db = Awaited<ReturnType<typeof createClient>>;

export type JobStatus = "running" | "idle" | "failed" | "skipped" | "off";
export type JobCardSwitch = { table: "job_switch" | "ai_switch"; key: string; label: string; on: boolean };
export type JobCardView = {
  key: JobCardKey;
  stage: JobStage;
  status: JobStatus;
  lastRunAt: string | null;
  lastError: string | null;
  /** 7-day totals; null when there were too many runs to add up on one screen. */
  week: { runs: number; in: number; out: number; usd: number | null } | null;
  weekRuns: number;
  switches: JobCardSwitch[];
};
export type RecentRun = { id: string; card: JobCardKey; startedAt: string; finishedAt: string | null; status: string; in: number | null; out: number | null };
export type JobsBoard = {
  cards: JobCardView[];
  recent: RecentRun[];
  today: { saved: number; read: number; suggestions: number | null; newMqls: number };
  /** Items added automatically and still pending Keep or Undo (owner decision 23). */
  addedPending: number;
  aiAllOn: boolean;
  canSwitch: boolean;
};

const DAY_MS = 86_400_000;
/** A run still marked running after this long is not shown as Running (job_begin fails stale rows on its own). */
const RUNNING_FRESH_MS = 3 * 60 * 60_000;
/** At most this many pages of 1,000 rows are added up per card. */
const MAX_PAGES = 12;

type PageResult<T> = PromiseLike<{ data: T[] | null; error: { message: string } | null; count?: number | null }>;

/** Every row of a window, pages fetched in parallel after the first (which carries the count). Null past the cap. */
async function windowRows<T>(page: (from: number, to: number) => PageResult<T>, what: string): Promise<{ rows: T[] | null; total: number }> {
  const first = await page(0, MAX_ROWS - 1);
  if (first.error) throw new Error(`Could not load ${what}: ${first.error.message}`);
  const total = first.count ?? first.data?.length ?? 0;
  const pages = Math.ceil(total / MAX_ROWS);
  if (pages > MAX_PAGES) return { rows: null, total };
  const rest = await Promise.all(Array.from({ length: Math.max(0, pages - 1) }, (_, i) => page((i + 1) * MAX_ROWS, (i + 2) * MAX_ROWS - 1)));
  const rows = [...(first.data ?? [])];
  for (const r of rest) {
    if (r.error) throw new Error(`Could not load ${what}: ${r.error.message}`);
    rows.push(...(r.data ?? []));
  }
  return { rows, total };
}

type RunRow = { started_at: string; status: string; error: string | null };
type Totals = { last: RunRow | null; week: JobCardView["week"]; weekRuns: number };

const sum = (xs: Array<number | null>) => xs.reduce<number>((a, b) => a + (b ?? 0), 0);

async function jobTotals(db: Db, source: Extract<JobSource, { kind: "job" }>, since: string): Promise<Totals> {
  const [last, week] = await Promise.all([
    db.from("job_run").select("started_at, status, error").eq("job", source.job).order("started_at", { ascending: false }).limit(1).maybeSingle(),
    windowRows(
      (from, to) => db.from("job_run").select("rows_in, rows_out, cost_usd", { count: "exact" }).eq("job", source.job).gte("started_at", since).order("id").range(from, to),
      "the job runs",
    ),
  ]);
  if (last.error) throw new Error(`Could not load the job runs: ${last.error.message}`);
  const rows = week.rows;
  const costs = rows?.map((r) => r.cost_usd).filter((c): c is number => c !== null) ?? [];
  return {
    last: last.data,
    weekRuns: week.total,
    week: rows ? { runs: week.total, in: sum(rows.map((r) => r.rows_in)), out: sum(rows.map((r) => r.rows_out)), usd: costs.length ? sum(costs) : null } : null,
  };
}

/** Feed runs of one lane: `job_run` rows joined to their feed (kind, per account or not, never the by-hand ones). */
function feedRuns<Q extends { in: (c: string, v: string[]) => Q; neq: (c: string, v: string) => Q; not: (c: string, op: string, v: null) => Q; is: (c: string, v: null) => Q }>(q: Q, lane: Extract<JobSource, { kind: "feeds" }>["lane"]): Q {
  const scoped = q.in("feed.kind", lane.kinds).neq("feed.schedule", "manual");
  return lane.perAccount ? scoped.not("feed.account_id", "is", null) : scoped.is("feed.account_id", null);
}

async function feedTotals(db: Db, source: Extract<JobSource, { kind: "feeds" }>, since: string): Promise<Totals> {
  const [last, week] = await Promise.all([
    // The newest run that did something: one feed's cooldown or switch-off skip says nothing about the lane.
    feedRuns(db.from("job_run").select("started_at, status, error, feed!inner(kind, schedule, account_id)"), source.lane).neq("status", "skipped").order("started_at", { ascending: false }).limit(1).maybeSingle(),
    windowRows(
      (from, to) => feedRuns(db.from("job_run").select("rows_in, rows_out, cost_usd, feed!inner(kind, schedule, account_id)", { count: "exact" }), source.lane).gte("started_at", since).order("id").range(from, to),
      "the feed runs",
    ),
  ]);
  if (last.error) throw new Error(`Could not load the feed runs: ${last.error.message}`);
  const rows = week.rows;
  return {
    last: last.data ? { started_at: last.data.started_at, status: last.data.status, error: last.data.error } : null,
    weekRuns: week.total,
    week: rows ? { runs: week.total, in: sum(rows.map((r) => r.rows_in)), out: sum(rows.map((r) => r.rows_out)), usd: sum(rows.map((r) => r.cost_usd)) } : null,
  };
}

/** AI steps: In = pages or requests handled (runs), Out = AI suggestions written, USD = recorded cost. */
async function aiTotals(db: Db, source: Extract<JobSource, { kind: "ai" }>, since: string): Promise<Totals> {
  const [last, week] = await Promise.all([
    db.from("ai_run").select("started_at, status, error").in("step", source.steps).order("started_at", { ascending: false }).limit(1).maybeSingle(),
    windowRows(
      (from, to) => db.from("ai_run").select("proposals_created, cost_usd", { count: "exact" }).in("step", source.steps).gte("started_at", since).order("id").range(from, to),
      "the AI runs",
    ),
  ]);
  if (last.error) throw new Error(`Could not load the AI runs: ${last.error.message}`);
  const rows = week.rows;
  return {
    last: last.data,
    weekRuns: week.total,
    week: rows ? { runs: week.total, in: week.total, out: sum(rows.map((r) => r.proposals_created)), usd: sum(rows.map((r) => r.cost_usd)) } : null,
  };
}

function totalsFor(db: Db, d: JobDef, since: string): Promise<Totals> {
  if (d.source.kind === "job") return jobTotals(db, d.source, since);
  if (d.source.kind === "feeds") return feedTotals(db, d.source, since);
  return aiTotals(db, d.source, since);
}

const JOB_CARD = new Map(JOBS.flatMap((d) => (d.source.kind === "job" ? [[d.source.job, d.key] as const] : [])));
const AI_CARD = new Map(JOBS.flatMap((d) => (d.source.kind === "ai" ? d.source.steps.map((s) => [s, d.key] as const) : [])));

/** The latest runs across every card, newest first (the read model, which runs every 20 s, shows only its latest). */
async function recentRuns(db: Db, since: string, limit: number): Promise<RecentRun[]> {
  const jobs = [...JOB_CARD.keys()].filter((j) => j !== "read_model");
  const [plain, readModel, feeds, ai] = await Promise.all([
    db.from("job_run").select("id, job, started_at, finished_at, status, rows_in, rows_out").in("job", jobs).gte("started_at", since).order("started_at", { ascending: false }).limit(limit),
    db.from("job_run").select("id, job, started_at, finished_at, status, rows_in, rows_out").eq("job", "read_model").order("started_at", { ascending: false }).limit(1),
    db.from("job_run").select("id, started_at, finished_at, status, rows_in, rows_out, feed!inner(kind, schedule, account_id)").neq("feed.schedule", "manual").gte("started_at", since).order("started_at", { ascending: false }).limit(limit * 3),
    db.from("ai_run").select("id, step, started_at, finished_at, status, proposals_created").in("step", [...AI_CARD.keys()]).gte("started_at", since).order("started_at", { ascending: false }).limit(limit),
  ]);
  for (const r of [plain, readModel, feeds, ai]) if (r.error) throw new Error(`Could not load the recent runs: ${r.error.message}`);
  const out: RecentRun[] = [];
  for (const r of [...(plain.data ?? []), ...(readModel.data ?? [])]) {
    const card = JOB_CARD.get(r.job);
    if (card) out.push({ id: r.id, card, startedAt: r.started_at, finishedAt: r.finished_at, status: r.status, in: r.rows_in, out: r.rows_out });
  }
  for (const r of feeds.data ?? []) {
    const card = r.feed ? cardForFeed(r.feed) : null;
    if (card) out.push({ id: r.id, card, startedAt: r.started_at, finishedAt: r.finished_at, status: r.status, in: r.rows_in, out: r.rows_out });
  }
  for (const r of ai.data ?? []) {
    const card = AI_CARD.get(r.step);
    if (card) out.push({ id: r.id, card, startedAt: r.started_at, finishedAt: r.finished_at, status: r.status, in: null, out: r.proposals_created });
  }
  return out.sort((a, b) => b.startedAt.localeCompare(a.startedAt)).slice(0, limit);
}

async function today(db: Db): Promise<JobsBoard["today"]> {
  const midnight = new Date();
  midnight.setUTCHours(0, 0, 0, 0);
  const since = midnight.toISOString();
  const [radar, read, suggestions, mqls] = await Promise.all([
    getScheduledJobs(db),
    db.from("ai_run").select("id", { count: "exact", head: true }).eq("step", "reader").eq("status", "succeeded").gte("started_at", since),
    windowRows(
      (from, to) => db.from("ai_run").select("proposals_created", { count: "exact" }).eq("step", "reader").gt("proposals_created", 0).gte("started_at", since).order("id").range(from, to),
      "today's AI runs",
    ),
    // MQLs the Auto-accept job qualified today (S-local-51 `lead.accept_batch_id`).
    db.from("lead").select("id", { count: "exact", head: true }).not("accept_batch_id", "is", null).gte("qualified_at", since),
  ]);
  if (read.error) throw new Error(`Could not load today's AI runs: ${read.error.message}`);
  if (mqls.error) throw new Error(`Could not load today's MQLs: ${mqls.error.message}`);
  const saved = Object.values(radar.today).reduce((a, l) => a + l.saved, 0);
  return { saved, read: read.count ?? 0, suggestions: suggestions.rows ? sum(suggestions.rows.map((r) => r.proposals_created)) : null, newMqls: mqls.count ?? 0 };
}

export async function getJobsBoard(): Promise<JobsBoard> {
  const user = await requireUser();
  const db = await createClient();
  const since = new Date(Date.now() - 7 * DAY_MS).toISOString();
  const [ai, jobSwitches, totals, recent, todayCounts, pending] = await Promise.all([
    getAiSettings(),
    db.from("job_switch").select("job, enabled"),
    Promise.all(JOBS.map((d) => totalsFor(db, d, since))),
    recentRuns(db, since, 10),
    today(db),
    listAccountsWithPendingBatches(),
  ]);
  if (jobSwitches.error) throw new Error(`Could not load the job switches: ${jobSwitches.error.message}`);
  const jobOn = (k: string) => jobSwitches.data.find((s) => s.job === k)?.enabled !== false;
  const aiSwitch = (k: string) => ai.switches.find((s) => s.scope === "step" && s.key === k);
  const aiAllOn = ai.switches.find((s) => s.scope === "all")?.enabled !== false;
  const masterOn = (m: JobDef["master"]) => (m === "feeds" ? jobOn("feeds") : m === "ai" ? aiAllOn : true);

  const cards = JOBS.map((d, i): JobCardView => {
    const t = totals[i] ?? { last: null, week: null, weekRuns: 0 };
    const switches = d.switches.map((s): JobCardSwitch => {
      if (s.table === "ai_switch") {
        const a = aiSwitch(s.key);
        return { ...s, label: a?.label ?? s.key, on: a?.enabled !== false };
      }
      return { ...s, label: V8_JOBS_WORDS.switchNames[s.key] ?? V8_JOBS_WORDS.cards[d.key].name, on: jobOn(s.key) };
    });
    const off = !masterOn(d.master) || switches.some((s) => !s.on);
    const last = t.last;
    const running = last?.status === "running" && Date.now() - Date.parse(last.started_at) < RUNNING_FRESH_MS;
    // The switches decide Off. job_begin writes a 'skipped' row ("switched off") while a switch is off; once it is
    // on again that row only means the job waits for its next run (Idle). Any other skip shows as Skipped.
    const skippedOff = last?.status === "skipped" && /switched off/i.test(last.error ?? "");
    const status: JobStatus = off ? "off" : running ? "running" : last?.status === "failed" ? "failed" : last?.status === "skipped" && !skippedOff ? "skipped" : "idle";
    return { key: d.key, stage: d.stage, status, lastRunAt: last?.started_at ?? null, lastError: last?.status === "failed" || (last?.status === "skipped" && !skippedOff) ? last.error : null, week: t.week, weekRuns: t.weekRuns, switches };
  });

  return { cards, recent, today: todayCounts, addedPending: pending.reduce((a, p) => a + p.items, 0), aiAllOn, canSwitch: user.tokenRole === "approver" || user.tokenRole === "admin" };
}
