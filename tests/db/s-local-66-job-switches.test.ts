import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { withJob } from "@/shared/jobs";
import { parseRadarParams } from "@/modules/collectors/rules/radar";
import { expectData, runDbTests, serviceClient, signInAs, type Db } from "./helpers";

/**
 * S-local-66 (remediation plan Phase 2): a switched-off job really stops. job_begin answers 'disabled' (with the id of
 * the 'skipped' row it writes), and withJob runs no work and calls no job_finish. The new job_switch rows exist so an
 * approver can switch account_scoring and radar_upkeep off; rule_version 'radar' v5 carries jobCadenceHours.
 */
describe.skipIf(!runDbTests)("S-local-66 job switches and schedules", { timeout: 60_000 }, () => {
  const svc = serviceClient();
  let approver: Db;
  const JOB = "detect_changes";
  const TEST_JOB = "test_s_local_66";

  beforeAll(async () => {
    approver = await signInAs("approver");
  }, 30_000);

  afterAll(async () => {
    await approver.rpc("set_job_switch", { p_job: JOB, p_enabled: true, p_reason: "S-local-66 test: back on" });
    await svc.from("job_run").delete().eq("job", TEST_JOB);
  });

  it("switched off → disabled, no work, a skipped row; back on → started and finished", async () => {
    const off = await approver.rpc("set_job_switch", { p_job: JOB, p_enabled: false, p_reason: "S-local-66 test" });
    expect(off.error).toBeNull();
    let ran = 0;
    const r = await withJob(svc, JOB, async () => {
      ran += 1;
      return 0;
    });
    expect(r.outcome).toBe("disabled");
    expect(ran).toBe(0);
    const last = expectData(await svc.from("job_run").select("status, error").eq("job", JOB).order("started_at", { ascending: false }).limit(1).single(), "last run");
    expect(last).toEqual({ status: "skipped", error: "switched off" });

    const on = await approver.rpc("set_job_switch", { p_job: JOB, p_enabled: true, p_reason: "S-local-66 test: back on" });
    expect(on.error).toBeNull();
    // Back on, job_begin starts the job again (a disabled answer is not sticky). The run itself uses a test-only job
    // name: a succeeded detect_changes row would move the real job's notification window ('since' = last success).
    const begin = expectData(await svc.rpc("job_begin", { p_job: TEST_JOB }), "begin");
    expect(begin[0]?.outcome).toBe("started");
    await svc.rpc("job_finish", { p_run_id: begin[0]?.run_id ?? "", p_status: "succeeded", p_error: "S-local-66 test run (no work)" });
    const r2 = await withJob(svc, TEST_JOB, async () => (ran += 1), { summary: () => ({ rowsIn: 0, rowsOut: 0, note: "S-local-66 test run (no work)" }) });
    expect(r2.outcome).toBe("succeeded");
    expect(ran).toBe(1);
    const fin = expectData(await svc.from("job_run").select("status").eq("id", r2.runId ?? "").single(), "test run");
    expect(fin.status).toBe("succeeded");
  });

  it("account_scoring and radar_upkeep have switches an approver can set", async () => {
    for (const job of ["account_scoring", "radar_upkeep"]) {
      const r = await approver.rpc("set_job_switch", { p_job: job, p_enabled: true, p_reason: "S-local-66 test (no change)" });
      expect(r.error, job).toBeNull();
    }
  });

  it("rule_version 'radar' v5 holds the job cadences", async () => {
    const row = expectData(await svc.from("rule_version").select("version, params").eq("rule", "radar").eq("program", "dfr").is("valid_to", null).single(), "radar");
    expect(row.version).toBeGreaterThanOrEqual(5);
    expect(parseRadarParams(row.params).jobCadenceHours).toEqual({ detectChanges: 24, aiText: 6, aiQuality: 24, aiDrift: 720 });
  });
});
