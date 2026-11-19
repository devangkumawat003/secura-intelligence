import { describe, expect, it, vi } from "vitest";
import { withJob, type JobDb } from "./jobs";

type Call = { fn: string; args: Record<string, unknown> };

function fakeDb(begin: { data: { run_id: string | null; outcome: string }[] | null; error: { message: string } | null }, finishError: string | null = null) {
  const calls: Call[] = [];
  const db = {
    rpc: async (fn: string, args: Record<string, unknown>) => {
      // Heartbeats (S-local-83) are checked in jobs-stop.test.ts; here only begin / finish.
      if (fn === "job_heartbeat") return { data: true, error: null };
      calls.push({ fn, args });
      if (fn === "job_begin") return begin;
      return { data: null, error: finishError ? { message: finishError } : null };
    },
  } as unknown as JobDb;
  return { db, calls };
}

describe("withJob (job rules, remediation plan Phase 2)", () => {
  const cases: { name: string; outcome: string; runId: string | null; expected: string }[] = [
    // job_begin returns the skipped row's id when switched off: the work must not run.
    { name: "switched off, with the skipped row's id", outcome: "disabled", runId: "skipped-row", expected: "disabled" },
    { name: "already running", outcome: "already_running", runId: null, expected: "already_running" },
    { name: "unknown outcome", outcome: "cooldown", runId: "x", expected: "failed" },
    { name: "started without an id", outcome: "started", runId: null, expected: "failed" },
  ];
  for (const c of cases) {
    it(`${c.name} → ${c.expected}, no work, no job_finish`, async () => {
      const { db, calls } = fakeDb({ data: [{ run_id: c.runId, outcome: c.outcome }], error: null });
      const work = vi.fn(async () => 1);
      const r = await withJob(db, "detect_changes", work);
      expect(r.outcome).toBe(c.expected);
      expect(work).not.toHaveBeenCalled();
      expect(calls.map((x) => x.fn)).toEqual(["job_begin"]);
    });
  }

  it("job_begin error → failed, no work", async () => {
    const { db } = fakeDb({ data: null, error: { message: "permission denied" } });
    const work = vi.fn(async () => 1);
    const r = await withJob(db, "x", work);
    expect(r).toMatchObject({ outcome: "failed", runId: null });
    expect(r.message).toContain("permission denied");
    expect(work).not.toHaveBeenCalled();
  });

  it("started → runs once with the run id, finishes succeeded with the summary", async () => {
    const { db, calls } = fakeDb({ data: [{ run_id: "run-1", outcome: "started" }], error: null });
    const r = await withJob(db, "ai_quality", async (id) => ({ id, n: 4 }), { staleMinutes: 90, summary: (v) => ({ rowsIn: v.n, rowsOut: 1, note: "ok" }) });
    expect(r).toMatchObject({ outcome: "succeeded", runId: "run-1", value: { id: "run-1", n: 4 }, message: "ok" });
    expect(calls[0]?.args).toEqual({ p_job: "ai_quality", p_stale_minutes: 90 });
    expect(calls[1]).toEqual({ fn: "job_finish", args: { p_run_id: "run-1", p_status: "succeeded", p_rows_in: 4, p_rows_out: 1, p_error: "ok" } });
  });

  it("the work throws → job_finish failed with the error, no throw", async () => {
    const { db, calls } = fakeDb({ data: [{ run_id: "run-2", outcome: "started" }], error: null });
    const r = await withJob(db, "x", async () => {
      throw new Error("boom");
    });
    expect(r).toMatchObject({ outcome: "failed", runId: "run-2", message: "boom" });
    expect(calls[1]).toEqual({ fn: "job_finish", args: { p_run_id: "run-2", p_status: "failed", p_error: "boom" } });
  });

  it("summary says failed → job_finish failed", async () => {
    const { db, calls } = fakeDb({ data: [{ run_id: "run-3", outcome: "started" }], error: null });
    const r = await withJob(db, "x", async () => 0, { summary: () => ({ failed: true, note: "all 3 failed" }) });
    expect(r.outcome).toBe("failed");
    expect(calls[1]?.args).toMatchObject({ p_status: "failed", p_error: "all 3 failed" });
  });

  it("job_finish error is reported, not swallowed", async () => {
    const { db } = fakeDb({ data: [{ run_id: "run-4", outcome: "started" }], error: null }, "run not found");
    const r = await withJob(db, "x", async () => 0);
    expect(r.outcome).toBe("failed");
    expect(r.message).toContain("run not found");
  });
});
