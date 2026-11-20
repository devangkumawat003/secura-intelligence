import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { accountSegment } from "@/shared/segment";
import { anonClient, cleanupRun, expectData, newAccount, runDbTests, serviceClient, signInAs, token, type Db } from "./helpers";

/**
 * S-local-107 (owner, 20 Nov 2026): every tracked account is DFR or SSP.
 * - The rule on insert (agency → dfr, enterprise → ssp, partner kinds → none) and its TS twin agree.
 * - A group (parent_body) turns SSP when a company joins it and back to DFR when it leaves.
 * - set_account_segment: a person sets it by hand (locks it), the rule then leaves it alone; null gives it back.
 *   Reason required, audited, approver/admin only (record.merge); anon blocked.
 * - The views and count RPCs carry the segment.
 */
describe.skipIf(!runDbTests)("S-local-107 account segment", { timeout: 120_000 }, () => {
  let member: Db;
  let approver: Db;
  const svc = serviceClient();
  const segmentOf = async (id: string) => expectData(await svc.from("account").select("segment, locked_fields").eq("id", id).single(), "account");

  beforeAll(async () => {
    [member, approver] = await Promise.all([signInAs("member"), signInAs("approver")]);
  }, 30_000);
  afterAll(async () => {
    await cleanupRun();
  }, 120_000);

  it("tags a new account by kind, like the TS rule", async () => {
    for (const kind of ["agency", "enterprise", "parent_body", "si", "vendor"] as const) {
      const id = await newAccount(member, { name: `ZZ Segment ${kind} ${token()}`, kind });
      expect((await segmentOf(id)).segment, kind).toBe(accountSegment({ kind }));
    }
  });

  it("a group is SSP while it has a company, DFR again when the company leaves", async () => {
    const group = await newAccount(member, { name: `ZZ Security Group ${token()}`, kind: "parent_body" });
    const company = await newAccount(member, { name: `ZZ Security Co ${token()}`, kind: "enterprise" });
    expect((await segmentOf(group)).segment).toBe("dfr");
    expect((await approver.rpc("set_account_parent", { p_account_id: company, p_parent_id: group, p_reason: "S-local-107 test" })).error).toBeNull();
    expect((await segmentOf(group)).segment).toBe("ssp");
    expect(accountSegment({ kind: "parent_body", hasCompanyChild: true })).toBe("ssp");
    expect((await approver.rpc("set_account_parent", { p_account_id: company, p_parent_id: null as unknown as string, p_reason: "S-local-107 test" })).error).toBeNull();
    expect((await segmentOf(group)).segment).toBe("dfr");
  });

  it("a person's choice wins and is audited; null gives it back to the rule", async () => {
    const id = await newAccount(member, { name: `ZZ Segment Hand ${token()}`, kind: "parent_body" });
    const byMember = await member.rpc("set_account_segment", { p_account_id: id, p_segment: "ssp", p_reason: "Security group" });
    expect(byMember.error?.code).toBe("42501");
    const noReason = await approver.rpc("set_account_segment", { p_account_id: id, p_segment: "ssp", p_reason: "" });
    expect(noReason.error?.hint).toBe("reason");
    const set = expectData(await approver.rpc("set_account_segment", { p_account_id: id, p_segment: "ssp", p_reason: "Security group" }), "set");
    expect(set).toMatchObject({ segment: "ssp", set_by_hand: true });
    const after = await segmentOf(id);
    expect(after.segment).toBe("ssp");
    expect(after.locked_fields).toContain("segment");
    const audit = expectData(await svc.from("audit_log").select("field, reason").eq("entity_id", id).eq("field", "segment"), "audit");
    expect(audit.some((a) => a.reason === "Security group")).toBe(true);

    const back = expectData(await approver.rpc("set_account_segment", { p_account_id: id, p_segment: null as unknown as string, p_reason: "Back to the rule" }), "back");
    expect(back).toMatchObject({ segment: "dfr", set_by_hand: false });
    expect((await segmentOf(id)).locked_fields).not.toContain("segment");
  });

  it("a partner kind cannot be tagged; anon cannot call it", async () => {
    const partner = await newAccount(member, { name: `ZZ Vendor ${token()}`, kind: "vendor" });
    const res = await approver.rpc("set_account_segment", { p_account_id: partner, p_segment: "ssp", p_reason: "Not a target" });
    expect(res.error?.hint).toBe("kind");
    const anon = await anonClient().rpc("set_account_segment", { p_account_id: partner, p_segment: "ssp", p_reason: "anon" });
    expect(anon.error).not.toBeNull();
  });

  it("views and counts carry the segment", async () => {
    const company = await newAccount(member, { name: `ZZ Segment View ${token()}`, kind: "enterprise" });
    expect((await member.rpc("set_dfr_profile", { p_account_id: company, p_agency_type: "security_guarding" })).error).toBeNull();
    // The precomputed list refreshes on its own schedule; the segment column is read live from account.
    const counts = expectData(await member.rpc("account_view_counts", { p_country: "ZZ", p_segment: "ssp" }).maybeSingle(), "counts");
    expect(counts).toHaveProperty("all_accounts");
    // Test accounts sit in ZZ, which has no country row: check every real country's split instead.
    const market = expectData(await member.from("v_country_market").select("country_code, accounts, dfr_accounts, ssp_accounts").limit(300), "market");
    expect(market.length).toBeGreaterThan(0);
    for (const m of market) expect((m.dfr_accounts ?? 0) + (m.ssp_accounts ?? 0), m.country_code ?? "").toBeLessThanOrEqual(m.accounts ?? 0);
    const leads = await member.rpc("lead_state_counts", { p_country: "ZZ", p_segment: "ssp" });
    expect(leads.error).toBeNull();
    const contacts = await member.rpc("contact_list_summary", { p_country: "ZZ", p_segment: "dfr" });
    expect(contacts.error).toBeNull();
    const signals = await member.rpc("signals_by_day", { p_country: "ZZ", p_segment: "ssp" });
    expect(signals.error).toBeNull();
  });
});
