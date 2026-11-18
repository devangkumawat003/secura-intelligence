import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { checkApproachable } from "@/modules/leads";
import { addEvidence, addItem, anonClient, cleanupRun, created, expectData, loose, newAccount, newClaim, newPerson, readClaim, runDbTests, serviceClient, signInAs, token, type Db, setScore } from "./helpers";

/**
 * P11b (S-local-23b): lead_gate refuses a champion whose job was not verified
 * within recheck.employmentMonths (parity with checkApproachable); the
 * champion shows in v_stale_records until verified; v_account_timeline lists
 * accepted facts with origin 'fact' and their confidence; anon reads
 * neither view.
 */
const mine = { leads: new Set<string>(), champions: new Set<string>() };

describe.skipIf(!runDbTests)("P11b stale records and buying signals", { timeout: 90_000 }, () => {
  let member: Db;
  let approver: Db;
  const svc = serviceClient();

  beforeAll(async () => {
    [member, approver] = await Promise.all([signInAs("member"), signInAs("approver")]);
  }, 30_000);

  afterAll(async () => {
    const s = loose(svc);
    if (created.accounts.size) {
      const { data } = await s.from("lead").select("id").in("account_id", [...created.accounts]);
      for (const l of (data ?? []) as { id: string }[]) mine.leads.add(l.id);
    }
    const all = [...mine.leads, ...mine.champions];
    if (all.length) await s.from("audit_log").delete().in("entity_id", all);
    if (mine.leads.size) await s.from("lead").delete().in("id", [...mine.leads]);
    if (mine.champions.size) await s.from("champion").delete().in("id", [...mine.champions]);
    await cleanupRun();
  }, 120_000);

  async function setup() {
    const agency = await newAccount(member);
    expect((await member.rpc("set_dfr_profile", { p_account_id: agency, p_agency_type: "police_local" })).error).toBeNull();
    await setScore(member, agency);
    const dock = await newClaim(member, { p_claim_type: "dock_deployment", p_subject_account_id: agency, p_value: { vendor: "DJI", model: "Dock 3", count: 1 } });
    const page = await addItem(member, `p11b/dock/${token()}`, "primary", undefined, new Date().toISOString().slice(0, 10)); // S-local-64: dated proof
    await addEvidence(member, dock, page.item_id, "supports", "The agency operates one DJI Dock 3.");
    expect((await readClaim(member, dock)).confidence).toBe("verified");
    const personId = await newPerson(member);
    // add_employment leaves last_verified_at null: never verified.
    const employmentId = expectData(await member.rpc("add_employment", { p_person_id: personId, p_account_id: agency, p_title: "Captain" }), "add_employment");
    expect((await member.rpc("add_person_email", { p_person_id: personId, p_email: `${token()}@agency.invalid`, p_status: "valid" })).error).toBeNull();
    const role = await newClaim(member, { p_claim_type: "person_role", p_subject_account_id: agency, p_subject_person_id: personId, p_value: { roleTitle: "Drone program lead", proofType: "quoted" } });
    const rolePage = await addItem(member, `p11b/role/${token()}`, "primary");
    await addEvidence(member, role, rolePage.item_id, "supports", "Captain X leads our drone program.");
    const championId = expectData(await member.rpc("create_champion", { p_person_id: personId, p_agency_account_id: agency, p_evidence_claim_id: role }), "create_champion");
    mine.champions.add(championId);
    // S-local-33: only a Champion or Decision maker can back a lead.
    expect((await member.rpc("set_contact_status", { p_champion_id: championId, p_status: "champion" })).error).toBeNull();
    return { agency, dock, championId, employmentId };
  }

  it("anon reads no stale records and no buying signals", async () => {
    for (const table of ["v_stale_records", "v_account_timeline"]) {
      const { data, error } = await loose(anonClient()).from(table).select("*").limit(1);
      expect(error !== null || (data ?? []).length === 0).toBe(true);
    }
  });

  it("an unverified or 13-month-old job refuses the lead and shows as stale; verifying it lets the lead through (parity with checkApproachable)", async () => {
    const { agency, dock, championId, employmentId } = await setup();
    const now = new Date();
    const qualify = () => approver.rpc("qualify_lead", { p_account_id: agency, p_champion_id: championId, p_dock_claim_id: dock });

    expect((await qualify()).error?.hint).toBe("not_verified_recently");
    expect(checkApproachable({ contactStatus: "champion", emails: [{ email: "x@y.z", status: "valid", suppressed: false }], employment: { endDate: null, lastVerifiedAt: null }, accountSuppressed: false, now }).reasons).toContain("not_verified_recently");
    const stale = expectData(await member.from("v_stale_records").select("kind, ref_id").eq("account_id", agency), "stale");
    expect(stale).toContainEqual({ kind: "contact_role", ref_id: championId });

    const old = new Date(now.getTime() - 396 * 86_400_000);
    expect((await svc.from("employment").update({ last_verified_at: old.toISOString() }).eq("id", employmentId)).error).toBeNull();
    expect((await qualify()).error?.hint).toBe("not_verified_recently");
    expect(checkApproachable({ contactStatus: "champion", emails: [{ email: "x@y.z", status: "valid", suppressed: false }], employment: { endDate: null, lastVerifiedAt: old }, accountSuppressed: false, now }).reasons).toContain("not_verified_recently");

    expect((await member.rpc("verify_employment", { p_employment_id: employmentId, p_reason: "checked on the agency website" })).error).toBeNull();
    expect(expectData(await member.from("v_stale_records").select("kind").eq("account_id", agency), "stale after").filter((s) => s.kind === "contact_role")).toEqual([]);
    const leadId = expectData(await qualify(), "qualify_lead");
    mine.leads.add(leadId);
  });

  it("the timeline lists an accepted fact as origin 'fact' with its confidence", async () => {
    const { agency, dock } = await setup();
    const rows = expectData(await member.from("v_account_timeline_live").select("kind, origin, ref_id, status").eq("account_id", agency), "timeline");
    expect(rows).toContainEqual({ kind: "dock_deployment", origin: "fact", ref_id: dock, status: "verified" });
    expect(rows.some((r) => r.kind === "stale_contact_role" && r.origin === "stale")).toBe(true);
  });
});
