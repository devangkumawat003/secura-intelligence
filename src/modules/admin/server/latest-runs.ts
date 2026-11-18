import "server-only";
import type { createClient } from "@/shared/supabase/server";

/**
 * The newest `job_run` of each job, read per job (index `job_run_job_started_idx`). The Jobs tables used to read
 * the newest 1,000 runs of all jobs at once, which the read model (a run every 20 s) fills in under 6 hours, so
 * every other job showed "never run". `feeds` is the newest run of any feed (`feed:<id>`), which the lanes write.
 */
type Db = Awaited<ReturnType<typeof createClient>>;

export type LatestRun = { status: string; startedAt: string; error: string | null };
export type JobRunSummary = { last: LatestRun | null; failedSince: number | null };

const forJob = <Q extends { eq: (c: string, v: string) => Q; like: (c: string, v: string) => Q }>(q: Q, job: string): Q =>
  job === "feeds" ? q.like("job", "feed:%") : q.eq("job", job);

/** Latest run per job, and (with `failedSince`) how many runs failed since then. Throws on a failed read. */
export async function latestRunsByJob(db: Db, jobs: string[], opts: { failedSince?: string } = {}): Promise<Map<string, JobRunSummary>> {
  const out = new Map<string, JobRunSummary>();
  await Promise.all(
    jobs.map(async (job) => {
      const [last, failed] = await Promise.all([
        forJob(db.from("job_run").select("status, started_at, error"), job).order("started_at", { ascending: false }).limit(1).maybeSingle(),
        opts.failedSince
          ? forJob(db.from("job_run").select("id", { count: "exact", head: true }), job).eq("status", "failed").gte("started_at", opts.failedSince)
          : Promise.resolve(null),
      ]);
      if (last.error) throw new Error(`Could not load the job runs: ${last.error.message}`);
      if (failed?.error) throw new Error(`Could not load the job runs: ${failed.error.message}`);
      out.set(job, {
        last: last.data ? { status: last.data.status, startedAt: last.data.started_at, error: last.data.error } : null,
        failedSince: failed ? (failed.count ?? 0) : null,
      });
    }),
  );
  return out;
}
