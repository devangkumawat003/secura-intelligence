import { describe, expect, it } from "vitest";
import { activeRunIds, finishActiveRuns, jobsStopping, trackRun, withJob, type JobDb } from "./jobs";

/** Remediation plan Phase 6 (S-local-83): runs beat while they work and are closed when the worker stops. */
function fakeDb() {
  const calls: { fn: string; args: Record<string, unknown> }[] = [];
  const db = {
    rpc: async (fn: string, args: Record<string, unknown>) => {
      calls.push({ fn, args });
      if (fn === "job_begin") return { data: [{ run_id: "run-1", outcome: "started" }], error: null };
      return { data: null, error: null };
    },
  } as unknown as JobDb;
  return { db, calls };
}

describe("job liveness and stop", () => {
  it("withJob beats at the start and stops beating when done", async () => {
    const { db, calls } = fakeDb();
    let during: string[] = [];
    await withJob(db, "ai_extract", async () => {
      during = activeRunIds().map((r) => r.job);
      return 1;
    });
    expect(calls.map((c) => c.fn)).toEqual(["job_begin", "job_heartbeat", "job_finish"]);
    expect(calls[1]?.args).toEqual({ p_run_id: "run-1" });
    expect(during).toEqual(["ai_extract"]);
    expect(activeRunIds()).toEqual([]);
  });

  it("finishActiveRuns closes open runs as failed with the reason, and then no new run starts", async () => {
    const { db, calls } = fakeDb();
    const closed: string[] = [];
    trackRun(db, "feed-run-9", "feed:abc", async (reason) => {
      closed.push(reason);
      return { error: null };
    });
    let release: () => void = () => undefined;
    const running = withJob(db, "ai_extract", () => new Promise<number>((r) => (release = () => r(1))));
    await new Promise((r) => setTimeout(r, 0));
    expect(activeRunIds().map((r) => r.job).sort()).toEqual(["ai_extract", "feed:abc"]);
    const n = await finishActiveRuns("worker stopped (SIGTERM)");
    expect(n).toBe(2);
    expect(closed).toEqual(["worker stopped (SIGTERM)"]);
    expect(calls).toContainEqual({ fn: "job_finish", args: { p_run_id: "run-1", p_status: "failed", p_error: "worker stopped (SIGTERM)" } });
    expect(jobsStopping.aborted).toBe(true);
    expect(activeRunIds()).toEqual([]);
    release();
    await running;
    const after = await withJob(db, "ai_extract", async () => 1);
    expect(after).toMatchObject({ outcome: "failed", runId: null });
  });
});
