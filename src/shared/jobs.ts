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

/** Runs `fn` under the job's lock and switch. Never throws for the job's own errors: they are on the run and in the result. */
export async function withJob<T>(db: JobDb, job: string, fn: (runId: string) => Promise<T>, opts: WithJobOptions<T> = {}): Promise<WithJobResult<T>> {
  const begin = await db.rpc("job_begin", { p_job: job, p_stale_minutes: opts.staleMinutes ?? 60 });
  const claim = begin.data?.[0];
  if (begin.error || !claim) return { outcome: "failed", runId: null, message: `Could not start ${job}: ${begin.error?.message ?? "no answer"}` };
  if (claim.outcome === "disabled") return { outcome: "disabled", runId: null, message: `${job} is switched off.` };
  if (claim.outcome === "already_running") return { outcome: "already_running", runId: null, message: `${job} is already running.` };
  if (claim.outcome !== "started" || !claim.run_id) return { outcome: "failed", runId: null, message: `Could not start ${job}: ${claim.outcome}` };
  const runId = claim.run_id;

  let value: T;
  try {
    value = await fn(runId);
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    const fin = await db.rpc("job_finish", { p_run_id: runId, p_status: "failed", p_error: message });
    return { outcome: "failed", runId, message: fin.error ? `${message} (job_finish: ${fin.error.message})` : message };
  }
  const done = opts.summary?.(value) ?? {};
  const status = done.failed ? "failed" : "succeeded";
  const fin = await db.rpc("job_finish", { p_run_id: runId, p_status: status, p_rows_in: done.rowsIn, p_rows_out: done.rowsOut, p_error: done.note });
  const message = done.note ?? status;
  if (fin.error) return { outcome: "failed", runId, value, message: `${message} (job_finish: ${fin.error.message})` };
  return status === "failed" ? { outcome: "failed", runId, value, message } : { outcome: "succeeded", runId, value, message };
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
