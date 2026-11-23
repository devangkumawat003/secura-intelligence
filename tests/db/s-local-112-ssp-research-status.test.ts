import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { anonClient, cleanupRun, expectData, newAccount, runDbTests, serviceClient, signInAs, token, type Db } from "./helpers";

/**
 * S-local-112 (owner decision 31, 23 Nov 2026): the SSP research record entered as it is, and the account status.
 * - Both tables: anon reads nothing; a signed-in member reads; nobody writes directly (RPCs only).
 * - upsert_account_research: accounts.write, creates then replaces, typed columns from the payload, audited.
 * - set_account_review_status: any member, closed values, null clears, audited with the reason.
 */
describe.skipIf(!runDbTests)("S-local-112 SSP research and status", { timeout: 120_000 }, () => {
  let member: Db;
  const svc = serviceClient();
  const anon = anonClient();
  let id = "";

  beforeAll(async () => {
    member = await signInAs("member");
    id = await newAccount(member, { name: `ZZ SSP Research ${token()}`, kind: "enterprise" });
  }, 30_000);
  afterAll(async () => {
    await cleanupRun();
  }, 120_000);

  const payload = (summary: string) => ({
    source: "test-dossier",
    researched_on: "2026-11-23",
    summary,
    website: "https://example.test",
    linkedin_url: "https://www.linkedin.com/company/example",
    drone_evidence: "dji",
    dji_dock: "yes",
    uses_flytbase: true,
    partners: ["DroneDivision"],
    revenue: { amount: 12500000, currency: "EUR", year: 2025, scope: "company", basis: "filing", source_url: "https://example.test/filing" },
    record: { docks: [{ maker: "DJI", model: "Dock 3", quote: "We run a DJI Dock 3." }] },
  });

  it("enters the research as it is, then replaces it; audited", async () => {
    const first = expectData(await member.rpc("upsert_account_research", { p_account_id: id, p_data: payload("First") }), "first");
    expect(first).toMatchObject({ created: true });
    const again = expectData(await member.rpc("upsert_account_research", { p_account_id: id, p_data: payload("Second") }), "again");
    expect(again).toMatchObject({ created: false });
    const row = expectData(await member.from("account_research").select("*").eq("account_id", id).single(), "row");
    expect(row).toMatchObject({ summary: "Second", drone_evidence: "dji", dji_dock: "yes", uses_flytbase: true, partners: ["DroneDivision"], revenue_currency: "EUR", revenue_year: 2025, revenue_basis: "filing" });
    expect(Number(row.revenue_amount)).toBe(12500000);
    const audit = expectData(await svc.from("audit_log").select("field").eq("entity_id", id).eq("field", "research"), "audit");
    expect(audit.length).toBe(2);
  });

  it("refuses an unknown drone evidence level", async () => {
    const bad = await member.rpc("upsert_account_research", { p_account_id: id, p_data: { ...payload("Bad"), drone_evidence: "maybe" } });
    expect(bad.error?.code).toBe("23514");
  });

  it("a member sets, changes and clears the status; every change audited", async () => {
    const set = await member.rpc("set_account_review_status", { p_account_id: id, p_status: "parked", p_reason: "Works with our partner", p_notes: "Check with DroneDivision" });
    expect(set.error).toBeNull();
    const row = expectData(await member.from("account_review_status").select("status, reason, notes, set_by").eq("account_id", id).single(), "status");
    expect(row).toMatchObject({ status: "parked", reason: "Works with our partner", notes: "Check with DroneDivision" });
    expect(row.set_by).toBeTruthy();
    expect((await member.rpc("set_account_review_status", { p_account_id: id, p_status: "qualified", p_reason: "", p_notes: "" })).error).toBeNull();
    expect((await member.rpc("set_account_review_status", { p_account_id: id, p_status: "", p_reason: "", p_notes: "" })).error).toBeNull();
    const cleared = expectData(await member.from("account_review_status").select("status").eq("account_id", id).single(), "cleared");
    expect(cleared.status).toBeNull();
    const audit = expectData(await svc.from("audit_log").select("reason").eq("entity_id", id).eq("field", "review_status"), "audit");
    expect(audit.length).toBe(3);
    expect(audit.some((a) => a.reason === "Works with our partner")).toBe(true);
  });

  it("refuses a status outside the list", async () => {
    const bad = await member.rpc("set_account_review_status", { p_account_id: id, p_status: "maybe", p_reason: "", p_notes: "" });
    expect(bad.error?.hint).toBe("status");
  });

  it("anon reads and writes nothing; nobody writes the tables directly", async () => {
    expect((await anon.from("account_research").select("account_id").eq("account_id", id)).data ?? []).toEqual([]);
    expect((await anon.from("account_review_status").select("account_id").eq("account_id", id)).data ?? []).toEqual([]);
    expect((await anon.rpc("set_account_review_status", { p_account_id: id, p_status: "parked", p_reason: "", p_notes: "" })).error).not.toBeNull();
    const direct = await member.from("account_review_status").update({ status: "qualified" }).eq("account_id", id).select();
    expect(direct.error !== null || (direct.data ?? []).length === 0).toBe(true);
    const insert = await member.from("account_research").insert({ account_id: id, source: "x", researched_on: "2026-11-23" });
    expect(insert.error).not.toBeNull();
  });
});
