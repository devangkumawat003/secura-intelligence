import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { addEvidence, addItem, anonClient, cleanupRun, created, expectData, loose, newAccount, newClaim, newPerson, readClaim, runDbTests, serviceClient, signInAs, token, userIdOf, type Db, setScore } from "./helpers";

/**
 * P7 leads and briefs (9.9, 9.10, 9.12, FR-CHAMP-6, S-6): the lead gate
 * (Tier 1/2, Proven DJI dock of the agency, a contact with status Champion or
 * Decision maker and a valid work email, not suppressed), one open lead per agency, disqualify with a reason; a brief
 * pre-filled by the app, Ready only by approver/admin and only with five
 * answers, owner/next action/date, no suppression and a job checked within
 * 12 months; the stale view; anon sees nothing.
 */

const mine = { leads: new Set<string>(), briefs: new Set<string>(), champions: new Set<string>(), suppressions: new Set<string>(), employments: new Set<string>() };

async function cleanupP7() {
  if (!runDbTests) return;
  const svc = loose(serviceClient());
  const del = async (table: string, ids: Set<string>) => {
    if (ids.size === 0) return;
    const { error } = await svc.from(table).delete().in("id", [...ids]);
    if (error) throw new Error(`cleanup ${table}: ${error.message}`);
  };
  // Leads and briefs of this run's agencies, even when a test died before recording the id.
  if (created.accounts.size) {
    const { data } = await svc.from("lead").select("id, brief_id").in("account_id", [...created.accounts]);
    for (const l of (data ?? []) as { id: string; brief_id: string | null }[]) {
      mine.leads.add(l.id);
      if (l.brief_id) mine.briefs.add(l.brief_id);
    }
  }
  const all = [...mine.leads, ...mine.briefs, ...mine.champions, ...mine.suppressions];
  if (all.length) await svc.from("audit_log").delete().in("entity_id", all);
  if (mine.leads.size) await svc.from("lead").update({ brief_id: null }).in("id", [...mine.leads]);
  await del("brief", mine.briefs);
  await del("lead", mine.leads);
  await del("champion", mine.champions);
  await del("suppression", mine.suppressions);
}

describe.skipIf(!runDbTests)("P7 leads and briefs", { timeout: 90_000 }, () => {
  let member: Db;
  let approver: Db;
  let approverId: string;

  beforeAll(async () => {
    [member, approver] = await Promise.all([signInAs("member"), signInAs("approver")]);
    approverId = await userIdOf("approver");
  }, 30_000);

  afterAll(async () => {
    await cleanupP7();
    await cleanupRun();
  }, 120_000);

  // --- builders ---------------------------------------------------------------

  /** An agency scored Tier 1 by hand (SCUBA, manual wins). */
  async function tier1Agency(): Promise<string> {
    const id = await newAccount(member);
    expect((await member.rpc("set_dfr_profile", { p_account_id: id, p_agency_type: "police_local" })).error).toBeNull();
    await setScore(member, id);
    return id;
  }

  /** A Proven dock fact of the agency with the given vendor (agency page = Primary). */
  async function dockFact(accountId: string, vendor: string): Promise<string> {
    const claim = await newClaim(member, { p_claim_type: "dock_deployment", p_subject_account_id: accountId, p_value: { vendor, model: "Dock 3", count: 1 } });
    // S-local-64: a lead's dock needs a proof page dated in the last 24 months.
    const page = await addItem(member, `p7/dock/${token()}`, "primary", undefined, new Date().toISOString().slice(0, 10));
    await addEvidence(member, claim, page.item_id, "supports", `The agency operates one ${vendor} Dock 3.`);
    expect((await readClaim(member, claim)).confidence).toBe("verified");
    return claim;
  }

  /** A champion (Candidate) of the agency with a current job and a work email. */
  async function champion(accountId: string): Promise<{ championId: string; personId: string; employmentId: string }> {
    const personId = await newPerson(member);
    const employmentId = expectData(await member.rpc("add_employment", { p_person_id: personId, p_account_id: accountId, p_title: "Captain" }), "add_employment");
    mine.employments.add(employmentId);
    // A job counts as checked only once a person verifies it (FR-CHAMP-6); add_employment leaves last_verified_at null.
    expect((await member.rpc("verify_employment", { p_employment_id: employmentId, p_reason: "checked on the agency website" })).error).toBeNull();
    expect((await member.rpc("add_person_email", { p_person_id: personId, p_email: `${token()}@agency.invalid`, p_status: "valid" })).error).toBeNull();
    const role = await newClaim(member, { p_claim_type: "person_role", p_subject_account_id: accountId, p_subject_person_id: personId, p_value: { roleTitle: "Drone program lead", proofType: "quoted" } });
    const page = await addItem(member, `p7/role/${token()}`, "primary");
    await addEvidence(member, role, page.item_id, "supports", "Captain X leads our drone program.");
    const championId = expectData(await member.rpc("create_champion", { p_person_id: personId, p_agency_account_id: accountId, p_evidence_claim_id: role }), "create_champion");
    mine.champions.add(championId);
    // S-local-33: contact status Champion (needs the Verified proof above).
    expect((await member.rpc("set_contact_status", { p_champion_id: championId, p_status: "champion" })).error).toBeNull();
    return { championId, personId, employmentId };
  }

  async function qualify(db: Db, accountId: string, championId: string, dockClaimId: string) {
    const res = await db.rpc("qualify_lead", { p_account_id: accountId, p_champion_id: championId, p_dock_claim_id: dockClaimId });
    if (res.data) mine.leads.add(res.data);
    return res;
  }

  async function suppress(accountId: string, reason = "do_not_contact") {
    const id = expectData(await member.rpc("add_suppression", { p_account_id: accountId, p_reason: reason, p_source: "test", p_verified_at: new Date().toISOString() }), "add_suppression");
    mine.suppressions.add(id);
    return id;
  }

  const FULL = { q1_account_why: "why", q2_trigger: "trigger", q3_champion: "champ", q4_angle: "angle", q5_path_in: "path" };

  async function readyLead() {
    const agency = await tier1Agency();
    const dock = await dockFact(agency, "DJI");
    const ch = await champion(agency);
    const leadId = expectData(await qualify(approver, agency, ch.championId, dock), "qualify_lead");
    return { agency, dock, ...ch, leadId };
  }

  async function brief(leadId: string, answers: Record<string, string> = FULL, withOwner = true) {
    const id = expectData(
      await member.rpc("create_brief", { p_lead_id: leadId, p_answers: answers, p_owner_user_id: withOwner ? approverId : undefined, p_next_action: withOwner ? "Call" : undefined, p_due_date: withOwner ? "2026-12-01" : undefined }),
      "create_brief",
    );
    mine.briefs.add(id);
    return id;
  }

  // ---------------------------------------------------------------------------
  describe("RLS", () => {
    it.each(["lead", "brief", "v_brief_stale"])("anon cannot read %s", async (table) => {
      const { data, error } = await loose(anonClient()).from(table).select("*").limit(1);
      expect(error !== null || (data ?? []).length === 0).toBe(true);
    });
    it("V7: a member cannot qualify or disqualify (approver or admin only)", async () => {
      const agency = await tier1Agency();
      const dock = await dockFact(agency, "DJI");
      const ch = await champion(agency);
      expect((await qualify(member, agency, ch.championId, dock)).error?.code).toBe("42501");
      const leadId = expectData(await qualify(approver, agency, ch.championId, dock), "qualify_lead");
      expect((await member.rpc("disqualify_lead", { p_lead_id: leadId, p_reason: "wrong_unit", p_note: "test" })).error?.code).toBe("42501");
    });
    it("anon cannot qualify", async () => {
      const { error } = await loose(anonClient()).rpc("qualify_lead", { p_account_id: "00000000-0000-0000-0000-000000000000", p_champion_id: "00000000-0000-0000-0000-000000000000", p_dock_claim_id: "00000000-0000-0000-0000-000000000000" });
      expect(error).not.toBeNull();
    });
  });

  describe("qualify_lead (9.12)", () => {
    it("qualifies a Tier 1 agency with a Proven DJI dock and a champion, audited", async () => {
      const { agency, leadId } = await readyLead();
      const lead = expectData(await member.from("lead").select("status, qualified_on, account_id").eq("id", leadId).single(), "read lead");
      expect(lead.status).toBe("qualified");
      expect(lead.account_id).toBe(agency);
      expect((lead.qualified_on as { tier: number }).tier).toBe(1);
      const audits = expectData(await serviceClient().from("audit_log").select("id").eq("entity_table", "lead").eq("entity_id", leadId), "audit");
      expect(audits.length).toBeGreaterThan(0);
    });

    it("refuses a Tier 3 agency", async () => {
      const agency = await newAccount(member);
      expect((await member.rpc("set_dfr_profile", { p_account_id: agency, p_agency_type: "police_local" })).error).toBeNull();
      const dock = await dockFact(agency, "DJI");
      const ch = await champion(agency);
      const { error } = await qualify(approver, agency, ch.championId, dock);
      expect(error?.hint).toBe("tier");
    });

    it("refuses a non-DJI dock (owner decision 2)", async () => {
      const agency = await tier1Agency();
      const dock = await dockFact(agency, "Skydio");
      const ch = await champion(agency);
      const { error } = await qualify(approver, agency, ch.championId, dock);
      expect(error?.hint).toBe("not_dji");
    });

    it("refuses a dock fact that is not Proven", async () => {
      const agency = await tier1Agency();
      const claim = await newClaim(member, { p_claim_type: "dock_deployment", p_subject_account_id: agency, p_value: { vendor: "DJI", count: 1 } });
      const ch = await champion(agency);
      const { error } = await qualify(approver, agency, ch.championId, claim);
      expect(error?.hint).toBe("dock_claim");
    });

    it("S-local-30: a parent body's DJI dock is context only, never the unit's own", async () => {
      const admin = await signInAs("admin");
      const parent = await newAccount(member);
      const unit = await tier1Agency();
      expect((await admin.rpc("set_account_parent", { p_account_id: unit, p_parent_id: parent, p_reason: "test" })).error).toBeNull();
      const parentDock = await dockFact(parent, "DJI");
      const row = expectData(await member.from("v_dfr_account_profile").select("dji_dock_proven, parent_dji_dock_proven").eq("account_id", unit).single(), "unit profile");
      expect(row).toEqual({ dji_dock_proven: false, parent_dji_dock_proven: true });
      const ch = await champion(unit);
      const { error } = await qualify(approver, unit, ch.championId, parentDock);
      expect(error?.hint).toBe("dock_claim");
    });

    it("refuses a champion of another agency", async () => {
      const agency = await tier1Agency();
      const other = await tier1Agency();
      const dock = await dockFact(agency, "DJI");
      const ch = await champion(other);
      const { error } = await qualify(approver, agency, ch.championId, dock);
      expect(error?.hint).toBe("champion");
    });

    it("S-local-33: refuses a contact whose status is Drone advocate; Decision maker qualifies", async () => {
      const agency = await tier1Agency();
      const dock = await dockFact(agency, "DJI");
      const ch = await champion(agency);
      expect((await member.rpc("set_contact_status", { p_champion_id: ch.championId, p_status: "drone_advocate" })).error).toBeNull();
      expect((await qualify(approver, agency, ch.championId, dock)).error?.hint).toBe("champion");
      expect((await member.rpc("set_contact_status", { p_champion_id: ch.championId, p_status: "decision_maker", p_reason: "signs the budget" })).error).toBeNull();
      expectData(await qualify(approver, agency, ch.championId, dock), "qualify_lead");
    });

    it("S-local-55: a contact with no valid work email still qualifies (owner decision 25)", async () => {
      const agency = await tier1Agency();
      const dock = await dockFact(agency, "DJI");
      const ch = await champion(agency);
      expect((await serviceClient().from("person_email").update({ status: "bounced" }).eq("person_id", ch.personId)).error).toBeNull();
      expectData(await qualify(approver, agency, ch.championId, dock), "qualify_lead");
    });

    it("refuses a suppressed agency", async () => {
      const agency = await tier1Agency();
      const dock = await dockFact(agency, "DJI");
      const ch = await champion(agency);
      await suppress(agency);
      const { error } = await qualify(approver, agency, ch.championId, dock);
      expect(error?.hint).toBe("suppressed");
    });

    it("refuses a second open lead for the same agency; allowed again after disqualify", async () => {
      const { agency, dock, championId, leadId } = await readyLead();
      const again = await qualify(approver, agency, championId, dock);
      expect(again.error?.hint).toBe("open_lead");
      expect((await approver.rpc("disqualify_lead", { p_lead_id: leadId, p_reason: "wrong_unit", p_note: "test" })).error).toBeNull();
      const lead = expectData(await member.from("lead").select("status, disqualify_reason").eq("id", leadId).single(), "read lead");
      expect(lead.status).toBe("disqualified");
      expect(lead.disqualify_reason).toBe("wrong_unit");
      const third = await qualify(approver, agency, championId, dock);
      expect(third.error).toBeNull();
    });
  });

  describe("briefs (9.10, FR-CHAMP-6)", () => {
    it("create_brief links the lead; a second brief is refused", async () => {
      const { leadId } = await readyLead();
      const id = await brief(leadId);
      const lead = expectData(await member.from("lead").select("brief_id").eq("id", leadId).single(), "read lead");
      expect(lead.brief_id).toBe(id);
      const { error } = await member.rpc("create_brief", { p_lead_id: leadId, p_answers: FULL });
      expect(error?.hint).toBe("has_brief");
    });

    it("a member cannot mark Ready; an approver can, and the cited facts are frozen", async () => {
      const { leadId, dock } = await readyLead();
      const id = await brief(leadId);
      const asMember = await member.rpc("set_brief_ready", { p_brief_id: id, p_cited_claim_ids: [dock] });
      expect(asMember.error?.code).toBe("42501");
      const asApprover = await approver.rpc("set_brief_ready", { p_brief_id: id, p_cited_claim_ids: [dock] });
      expect(asApprover.error).toBeNull();
      const b = expectData(await member.from("brief").select("status, cited_claim_ids, ready_by").eq("id", id).single(), "read brief");
      expect(b.status).toBe("ready");
      expect(b.cited_claim_ids).toEqual([dock]);
      expect(b.ready_by).toBe(approverId);
      const stale = expectData(await member.from("v_brief_stale").select("stale").eq("brief_id", id).single(), "stale");
      expect(stale.stale).toBe(false);
      // Editing a Ready brief is refused; back to draft by the approver works.
      expect((await member.rpc("update_brief", { p_brief_id: id, p_answers: FULL })).error?.hint).toBe("not_draft");
      expect((await approver.rpc("set_brief_status", { p_brief_id: id, p_status: "draft" })).error).toBeNull();
    });

    it("a blank answer blocks Ready", async () => {
      const { leadId } = await readyLead();
      const id = await brief(leadId, { ...FULL, q4_angle: "  " });
      const { error } = await approver.rpc("set_brief_ready", { p_brief_id: id });
      expect(error?.hint).toBe("blank_answer");
    });

    it("a missing owner, next action or due date blocks Ready", async () => {
      const { leadId } = await readyLead();
      const id = await brief(leadId, FULL, false);
      const { error } = await approver.rpc("set_brief_ready", { p_brief_id: id });
      expect(error?.hint).toBe("missing_owner");
    });

    it("a suppressed agency blocks Ready", async () => {
      const { leadId, agency } = await readyLead();
      const id = await brief(leadId);
      await suppress(agency, "customer");
      const { error } = await approver.rpc("set_brief_ready", { p_brief_id: id });
      expect(error?.hint).toBe("suppressed");
    });

    it("a champion job checked more than 12 months ago blocks Ready", async () => {
      const { leadId, employmentId } = await readyLead();
      const id = await brief(leadId);
      const old = new Date(Date.now() - 400 * 86_400_000).toISOString();
      const { error: bd } = await serviceClient().from("employment").update({ last_verified_at: old }).eq("id", employmentId);
      expect(bd).toBeNull();
      const { error } = await approver.rpc("set_brief_ready", { p_brief_id: id });
      expect(error?.hint).toBe("champion_not_verified");
      expect((await member.rpc("verify_employment", { p_employment_id: employmentId, p_reason: "checked on the agency website" })).error).toBeNull();
      expect((await approver.rpc("set_brief_ready", { p_brief_id: id })).error).toBeNull();
    });

    it("a Ready brief goes stale when a cited fact changes; an archived brief is final", async () => {
      const { leadId, dock } = await readyLead();
      const id = await brief(leadId);
      expect((await approver.rpc("set_brief_ready", { p_brief_id: id, p_cited_claim_ids: [dock] })).error).toBeNull();
      const page = await addItem(member, `p7/contra/${token()}`, "primary");
      await addEvidence(member, dock, page.item_id, "contradicts", "The agency has no dock.");
      const stale = expectData(await member.from("v_brief_stale").select("stale").eq("brief_id", id).single(), "stale");
      expect(stale.stale).toBe(true);
      expect((await member.rpc("set_brief_status", { p_brief_id: id, p_status: "archived" })).error).toBeNull();
      expect((await approver.rpc("set_brief_status", { p_brief_id: id, p_status: "draft" })).error?.hint).toBe("archived");
    });
  });

  describe("suppression (9.9)", () => {
    it("a customer row needs a source and a verified date, expires after 90 days, and can be ended with a reason", async () => {
      const agency = await newAccount(member);
      const bad = await member.rpc("add_suppression", { p_account_id: agency, p_reason: "customer" });
      expect(bad.error).not.toBeNull();
      const id = await suppress(agency, "customer");
      const row = expectData(await member.from("suppression").select("expires_at").eq("id", id).single(), "read suppression");
      expect(row.expires_at).not.toBeNull();
      const effective = expectData(await member.from("v_suppression_effective").select("account_id").eq("account_id", agency), "effective");
      expect(effective.length).toBe(1);
      expect((await member.rpc("end_suppression", { p_id: id, p_reason: "contract ended" })).error).toBeNull();
      const after = expectData(await member.from("v_suppression_effective").select("account_id").eq("account_id", agency), "effective after");
      expect(after.length).toBe(0);
    });
  });
});
