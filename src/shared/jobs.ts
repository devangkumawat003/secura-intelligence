import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/shared/db/types";

/**
 * The job rules (PRD 12 / G.7) in one place: `job_begin` takes the job's lock and kill switch, the work runs only when
 * the answer is `started`, and `job_finish` always closes the run as succeeded or failed with the error.
 *
 * Why (remediation plan Phase 2, 18 Nov 2026): `job_begin` also returns a run id when the job is switched off (the
 * `skipped` row it writes, outcome `disabled`), so a caller that only checked the id ran a switched-off job and then
 * failed on `job_finish` ("run not found or already finished").
 *
 * No `server-only` import: it takes the client it is given (the service role in jobs), so a unit test can pass a fake.
 */
export type JobDb = SupabaseClient<Database>;

export type JobDone = { rowsIn?: number; rowsOut?: number; note?: string; failed?: boolean };

export type WithJobResult<T> =
  | { outcome: "disabled" | "already_running"; runId: null; message: string }
  | { outcome: "succeeded"; runId: string; value: T; message: string }
  | { outcome: "failed"; runId: string | null; message: string; value?: T };

export type WithJobOptions<T> = {
  /** Minutes after which a running row of this job counts as crashed (job_begin fails it). Default 60. */
  staleMinutes?: number;
  /** Rows in / out, the note stored on the run, and whether the work counts as failed. */
  summary?: (value: T) => JobDone;
};

// ---- Liveness (remediation plan Phase 6, S-local-83) -------------------------------------------------------------
// Every run started here (and every feed run, through `trackRun`) beats `job_run.heartbeat_at` right away and every
// minute; job_begin fails a run that beat and has been silent for `DEAD_MINUTES`, so a worker killed without a word
// blocks its job for minutes, not an hour. A worker that is told to stop (SIGTERM / SIGINT) closes its own runs first
// with `finishActiveRuns`.

export const HEARTBEAT_MS = 60_000;
/** Must stay above HEARTBEAT_MS with room for a slow beat; job_begin's p_dead_minutes default (5). */
export const DEAD_MINUTES = 5;

type ActiveRun = { db: JobDb; job: string; finish: (reason: string) => PromiseLike<{ error: { message: string } | null }>; timer: ReturnType<typeof setInterval> };
const activeRuns = new Map<string, ActiveRun>();
const stopController = new AbortController();

/** Aborted when the process is stopping (finishActiveRuns): long work can check it and end early. */
export const jobsStopping: AbortSignal = stopController.signal;

async function beat(db: JobDb, runId: string, job: string): Promise<void> {
  try {
    const { error } = await db.rpc("job_heartbeat", { p_run_id: runId });
    if (error) console.warn(`job ${job}: heartbeat not saved: ${error.message}`);
  } catch (err) {
    console.warn(`job ${job}: heartbeat not saved: ${err instanceof Error ? err.message : String(err)}`);
  }
}

export type TrackedRun = { done: () => void };

/**
 * Beats a running `job_run` row until `done()`, and lets `finishActiveRuns` close it with `finish` when the process
 * stops. Used by `withJob` and by runners that start runs with their own RPC (feed_run_begin). Call `done()` in a
 * `finally`, or the run keeps beating while nothing runs.
 */
export function trackRun(db: JobDb, runId: string, job: string, finish: ActiveRun["finish"], opts: { maxMinutes?: number } = {}): TrackedRun {
  void beat(db, runId, job);
  // Never beats past the job's stale limit: a run nobody finishes is then freed by job_begin's old rule.
  const until = Date.now() + (opts.maxMinutes ?? 60) * 60_000;
  const timer = setInterval(() => {
    if (Date.now() > until) clearInterval(timer);
    else void beat(db, runId, job);
  }, HEARTBEAT_MS);
  // A beat timer never keeps the process alive by itself.
  if (typeof timer === "object" && timer && "unref" in timer) timer.unref();
  activeRuns.set(runId, { db, job, finish, timer });
  return {
    done: () => {
      clearInterval(timer);
      activeRuns.delete(runId);
    },
  };
}

/** The runs this process has open (job and run id), for logs. */
export function activeRunIds(): { runId: string; job: string }[] {
  return [...activeRuns].map(([runId, r]) => ({ runId, job: r.job }));
}

/**
 * Closes every run this process has open as failed with `reason` (a worker told to stop), and aborts `jobsStopping`.
 * Returns how many were closed. Never throws; waits at most `timeoutMs` for the database.
 */
export async function finishActiveRuns(reason: string, timeoutMs = 8_000): Promise<number> {
  stopController.abort();
  const runs = [...activeRuns];
  for (const [, r] of runs) clearInterval(r.timer);
  activeRuns.clear();
  const closeOne = async ([runId, r]: [string, ActiveRun]): Promise<boolean> => {
    try {
      const { error } = await r.finish(reason);
      if (error) console.warn(`job ${r.job} (${runId}) not closed: ${error.message}`);
      return !error;
    } catch (err) {
      console.warn(`job ${r.job} (${runId}) not closed: ${err instanceof Error ? err.message : String(err)}`);
      return false;
    }
  };
  const all = Promise.all(runs.map(closeOne)).then((ok) => ok.filter(Boolean).length);
  const timeout = new Promise<number>((resolve) => setTimeout(() => resolve(0), timeoutMs).unref?.());
  return Promise.race([all, timeout]);
}

export type BegunJob =
  | { outcome: "started"; runId: string; finish: (status: "succeeded" | "failed", done?: { rowsIn?: number; rowsOut?: number; note?: string }) => Promise<{ error: string | null }> }
  | { outcome: "disabled" | "already_running" | "failed"; runId: null; message: string };

/**
 * The low-level start for jobs whose code needs its own control flow (dry runs, several early returns): job_begin,
 * the outcome check, the heartbeat and the stop hook. The caller must call `finish` on every path (`withJob` does it
 * for you; prefer it). A run whose `finish` is never called stops beating after `staleMinutes`, so job_begin's old
 * 60-minute rule still frees the job.
 */
export async function beginJob(db: JobDb, job: string, opts: { staleMinutes?: number } = {}): Promise<BegunJob> {
  if (jobsStopping.aborted) return { outcome: "failed", runId: null, message: `${job} not started: the worker is stopping.` };
  const staleMinutes = opts.staleMinutes ?? 60;
  const begin = await db.rpc("job_begin", { p_job: job, p_stale_minutes: staleMinutes });
  const claim = begin.data?.[0];
  if (begin.error || !claim) return { outcome: "failed", runId: null, message: `Could not start ${job}: ${begin.error?.message ?? "no answer"}` };
  if (claim.outcome === "disabled") return { outcome: "disabled", runId: null, message: `${job} is switched off.` };
  if (claim.outcome === "already_running") return { outcome: "already_running", runId: null, message: `${job} is already running.` };
  if (claim.outcome !== "started" || !claim.run_id) return { outcome: "failed", runId: null, message: `Could not start ${job}: ${claim.outcome}` };
  const runId = claim.run_id;
  const tracked = trackRun(db, runId, job, (reason) => db.rpc("job_finish", { p_run_id: runId, p_status: "failed", p_error: reason }), { maxMinutes: staleMinutes });
  let finished = false;
  return {
    outcome: "started",
    runId,
    finish: async (status, done = {}) => {
      tracked.done();
      if (finished) return { error: null };
      finished = true;
      const fin = await db.rpc("job_finish", { p_run_id: runId, p_status: status, p_rows_in: done.rowsIn, p_rows_out: done.rowsOut, p_error: done.note });
      return { error: fin.error?.message ?? null };
    },
  };
}

/** Runs `fn` under the job's lock and switch. Never throws for the job's own errors: they are on the run and in the result. */
export async function withJob<T>(db: JobDb, job: string, fn: (runId: string) => Promise<T>, opts: WithJobOptions<T> = {}): Promise<WithJobResult<T>> {
  const begun = await beginJob(db, job, { staleMinutes: opts.staleMinutes });
  if (begun.outcome !== "started") return begun.outcome === "failed" ? { outcome: "failed", runId: null, message: begun.message } : { outcome: begun.outcome, runId: null, message: begun.message };
  const { runId } = begun;

  let value: T;
  try {
    value = await fn(runId);
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    const fin = await begun.finish("failed", { note: message });
    return { outcome: "failed", runId, message: fin.error ? `${message} (job_finish: ${fin.error})` : message };
  }
  const done = opts.summary?.(value) ?? {};
  const status = done.failed ? "failed" : "succeeded";
  const fin = await begun.finish(status, { rowsIn: done.rowsIn, rowsOut: done.rowsOut, note: done.note });
  const message = done.note ?? status;
  if (fin.error) return { outcome: "failed", runId, value, message: `${message} (job_finish: ${fin.error})` };
  return status === "failed" ? { outcome: "failed", runId, value, message } : { outcome: "succeeded", runId, value, message };
}

/** What a job body returns to `runAsJob`: the caller's result, and what goes on the run. */
export type JobBody<R> = { result: R; rowsIn?: number; rowsOut?: number; note?: string; failed?: boolean };

/**
 * `withJob` for jobs that return their own result type (the AI jobs, the indexer, detect_changes): `fn` returns the
 * result plus what goes on the run; `skipped` maps a switched-off or already-running job, `failed` a start failure
 * (`runId` null) or a thrown error, to the caller's result.
 */
export async function runAsJob<R>(
  db: JobDb,
  job: string,
  fn: (runId: string) => Promise<JobBody<R>>,
  map: { skipped: (outcome: "disabled" | "already_running") => R; failed: (message: string, runId: string | null) => R },
  opts: { staleMinutes?: number } = {},
): Promise<R> {
  const r = await withJob(db, job, fn, { staleMinutes: opts.staleMinutes, summary: (v) => ({ rowsIn: v.rowsIn, rowsOut: v.rowsOut, note: v.note, failed: v.failed }) });
  if (r.outcome === "disabled" || r.outcome === "already_running") return map.skipped(r.outcome);
  if ("value" in r && r.value) return r.value.result;
  return map.failed(r.message, r.runId);
}

/** The jobs switched off in `job_switch` (a missing row counts as on, as in job_begin). */
export async function jobsSwitchedOff(db: JobDb): Promise<Set<string>> {
  const { data, error } = await db.from("job_switch").select("job").eq("enabled", false);
  if (error) throw new Error(`job_switch: ${error.message}`);
  return new Set((data ?? []).map((r) => r.job));
}

/** When the newest succeeded run of `job` finished (ms since epoch; 0 = never). */
export async function lastSucceededAt(db: JobDb, job: string): Promise<number> {
  const { data, error } = await db.from("job_run").select("finished_at").eq("job", job).eq("status", "succeeded").not("finished_at", "is", null).order("finished_at", { ascending: false }).limit(1).maybeSingle();
  if (error) throw new Error(`job_run ${job}: ${error.message}`);
  return data?.finished_at ? new Date(data.finished_at).getTime() : 0;
}
