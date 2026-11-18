import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { DATA_CHECKS, TEST_DATA_MARKERS, parseSample } from "@/modules/checks";
import { addEvidence, addItem, anonClient, cleanupRun, expectData, loose, newAccount, newClaim, runDbTests, serviceClient, signInAs, token, type Db } from "./helpers";

/**
 * S-local-65: nightly data checks. data_check is readable by signed-in users only; run_data_check /
 * record_data_check need collector.manage (or the service role) and only take their own kind of key; a sample
 * holds at most 50 rows; the catalog in TS matches the rows; checks find the rows they describe; a switched-off
 * job answers 'disabled'.
 */
describe.skipIf(!runDbTests)("S-local-65 data checks", { timeout: 120_000 }, () => {
  let member: Db;
  let approver: Db;
  const svc = serviceClient();
  const params = { testData: TEST_DATA_MARKERS };

  beforeAll(async () => {
    member = await signInAs("member");
    approver = await signInAs("approver");
  }, 30_000);

  afterAll(async () => {
    await cleanupRun();
  }, 120_000);

  it("anon can neither read nor run", async () => {
    const anon = anonClient();
    const read = await anon.from("data_check").select("key");
    expect(read.data ?? []).toHaveLength(0);
    expect((await loose(anon).rpc("run_data_check", { p_key: "test_data" })).error).not.toBeNull();
    expect((await loose(anon).rpc("record_data_check", { p_key: "dock_no_dock_word", p_row_count: 0, p_sample: [] })).error).not.toBeNull();
  });

  it("the TS catalog matches the rows (keys, steps, where computed)", async () => {
    const rows = expectData(await member.from("data_check").select("key, node, computed_in").order("key"), "data_check");
    const want = DATA_CHECKS.map((c) => ({ key: c.key, node: c.node, computed_in: c.computedIn })).sort((a, b) => a.key.localeCompare(b.key));
    expect(rows).toEqual(want);
  });

  it("a member cannot run a check or write a result", async () => {
    expect((await member.rpc("run_data_check", { p_key: "test_data", p_params: params })).error?.message).toMatch(/permission|not allowed|denied/i);
    expect((await member.rpc("record_data_check", { p_key: "dock_no_dock_word", p_row_count: 0, p_sample: [] })).error).not.toBeNull();
  });

  it("each RPC takes only its own kind of check", async () => {
    expect((await approver.rpc("run_data_check", { p_key: "dock_no_dock_word" })).error).not.toBeNull();
    expect((await approver.rpc("record_data_check", { p_key: "test_data", p_row_count: 0, p_sample: [] })).error).not.toBeNull();
    const big = Array.from({ length: 51 }, (_, i) => ({ kind: "fact", id: String(i), account_id: null, label: null, detail: null }));
    expect((await approver.rpc("record_data_check", { p_key: "dock_no_dock_word", p_row_count: 51, p_sample: big })).error).not.toBeNull();
  });

  it("Test data present finds this run's test page and account, audited", async () => {
    // "!" sorts before letters and digits, so the account lands in the 50-row sample.
    const acc = await newAccount(member, { name: `!S65 ${token()}` });
    const n = expectData(await approver.rpc("run_data_check", { p_key: "test_data", p_params: params }), "run_data_check");
    expect(n).toBeGreaterThanOrEqual(2);
    const row = expectData(await member.from("data_check").select("id, row_count, sample, last_run_at, error, rule_version_id").eq("key", "test_data").single(), "row");
    expect(row.row_count).toBe(n);
    expect(row.error).toBeNull();
    expect(row.rule_version_id).not.toBeNull();
    const sample = parseSample(row.sample);
    expect(sample.length).toBe(Math.min(50, n));
    expect(sample.every((h) => h.kind === "account" || h.kind === "page")).toBe(true);
    expect(sample.some((h) => h.kind === "account" && h.id === acc)).toBe(true);
    const audit = expectData(await svc.from("audit_log").select("field").eq("entity_table", "data_check").eq("entity_id", row.id).limit(1), "audit");
    expect(audit).toHaveLength(1);
  });

  it("Boilerplate proof quotes finds a fact proven by a form label", async () => {
    const acc = await newAccount(member, { name: `!S65 ${token()}` });
    const item = await addItem(member, `s65/${token()}`, "primary");
    const fact = await newClaim(member, { p_claim_type: "tender", p_subject_account_id: acc, p_value: { title: "Drones" } });
    await addEvidence(member, fact, item.item_id, "supports", "Address for submission: https://example.invalid/tender");
    expectData(await approver.rpc("run_data_check", { p_key: "boilerplate_quote" }), "run_data_check");
    const row = expectData(await member.from("data_check").select("row_count, sample").eq("key", "boilerplate_quote").single(), "row");
    expect(row.row_count ?? 0).toBeGreaterThanOrEqual(1);
    expect(parseSample(row.sample).some((h) => h.kind === "fact" && h.id === fact && h.account_id === acc)).toBe(true);
  });

  it("record_data_check stores a TS result; a failure keeps the error and no count", async () => {
    const sample = [{ kind: "fact", id: crypto.randomUUID(), account_id: null, label: "Test", detail: "DJI" }];
    expect((await approver.rpc("record_data_check", { p_key: "dock_maker_unknown", p_row_count: 1, p_sample: sample })).error).toBeNull();
    let row = expectData(await member.from("data_check").select("row_count, sample, error").eq("key", "dock_maker_unknown").single(), "row");
    expect(row.row_count).toBe(1);
    expect(parseSample(row.sample)).toEqual(sample);
    expect((await approver.rpc("record_data_check", { p_key: "dock_maker_unknown", p_row_count: 0, p_sample: [], p_error: "boom" })).error).toBeNull();
    row = expectData(await member.from("data_check").select("row_count, sample, error").eq("key", "dock_maker_unknown").single(), "row");
    expect(row.row_count).toBeNull();
    expect(row.error).toBe("boom");
  });

  it("a switched-off data_checks job answers 'disabled' (the lane runs only on 'started')", async () => {
    expect((await approver.rpc("set_job_switch", { p_job: "data_checks", p_enabled: false, p_reason: "S-local-65 DB test" })).error).toBeNull();
    try {
      const begin = expectData(await svc.rpc("job_begin", { p_job: "data_checks", p_stale_minutes: 60 }), "job_begin");
      expect(begin[0]?.outcome).toBe("disabled");
    } finally {
      expect((await approver.rpc("set_job_switch", { p_job: "data_checks", p_enabled: true, p_reason: "S-local-65 DB test done" })).error).toBeNull();
    }
  });
});
