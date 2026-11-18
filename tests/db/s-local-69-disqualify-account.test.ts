import { createClient } from "@supabase/supabase-js";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Database } from "@/shared/db/types";
import { addEvidence, addItem, anonClient, cleanupRun, expectData, newAccount, newClaim, newPerson, readClaim, runDbTests, serviceClient, setScore, signInAs, token, type Db } from "./helpers";

/**
 * S-local-69 (owner, 18 Nov 2026): Disqualify works on an account that is not an MQL yet.
 * - disqualify_account on a non-MQL account → a disqualified lead row with no champion / dock / qualifier,
 *   lead_state 'disqualified' (board column not_now) on v_lead_board, audited. A second click keeps the first row.
 * - member and anon refused; reasons are the existing list (Other needs a note).
 * - an open MQL: disqualify_account closes it (same row as disqualify_lead).
 * - qualify later: a person can still qualify (new lead row); the Auto-accept user is refused (hint 'disqualified')
 *   while the disqualification is in force, and allowed again after a person's Undo.
 * - undo_disqualify: member refused; the board goes back to the computed state; an undone automatic MQL is final.
 */

const BOT_EMAIL = "auto-accept@flytbase.com";
const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? process.env.SUPABASE_ANON_KEY ?? "";
const TODAY = new Date().toISOString().slice(0, 10);

describe.skipIf(!runDbTests)("S-local-69 disqualify an account that is not an MQL", { timeout: 180_000 }, () => {
  let member: Db;
  let approver: Db;
  let bot: Db | null = null;
  const svc = serviceClient();

  beforeAll(async () => {
    [member, approver] = await Promise.all([signInAs("member"), signInAs("approver")]);
    if (process.env.AUTO_ACCEPT_PASSWORD) {
      const b = createClient<Database>(url, key, { auth: { persistSession: false, autoRefreshToken: false } });
      const { error } = await b.auth.signInWithPassword({ email: BOT_EMAIL, password: process.env.AUTO_ACCEPT_PASSWORD });
      if (!error) bot = b;
    }
  }, 30_000);

  afterAll(async () => {
    await cleanupRun();
  }, 180_000);

  async function agency(scored = true): Promise<string> {
    const id = await newAccount(member);
    expect((await member.rpc("set_dfr_profile", { p_account_id: id, p_agency_type: "police_local" })).error).toBeNull();
    if (scored) await setScore(member, id);
    return id;
  }

  /** A full MQL candidate: Tier 1, a Verified DJI dock (recent Primary page), a Champion with a verified job. */
  async function candidate(): Promise<{ account: string; dock: string; champion: string }> {
    const account = await agency();
    const dock = await newClaim(member, { p_claim_type: "dock_deployment", p_subject_account_id: account, p_value: { vendor: "DJI", model: "Dock 3", count: 1 } });
    const page = await addItem(member, `s69/dock/${token()}`, "primary", undefined, TODAY);
    await addEvidence(member, dock, page.item_id, "supports", "The agency operates one DJI Dock 3.");
    expect((await readClaim(member, dock)).confidence).toBe("verified");
    const personId = await newPerson(member);
    const job = expectData(await member.rpc("add_employment", { p_person_id: personId, p_account_id: account, p_title: "Captain" }), "add_employment");
    expect((await member.rpc("verify_employment", { p_employment_id: job, p_reason: "checked on the agency website" })).error).toBeNull();
    const role = await newClaim(member, { p_claim_type: "person_role", p_subject_account_id: account, p_subject_person_id: personId, p_value: { roleTitle: "Drone program lead", proofType: "quoted" } });
    const rolePage = await addItem(member, `s69/role/${token()}`, "primary", undefined, TODAY);
    await addEvidence(member, role, rolePage.item_id, "supports", "Captain X leads our drone program.");
    const champion = expectData(await member.rpc("create_champion", { p_person_id: personId, p_agency_account_id: account, p_evidence_claim_id: role }), "create_champion");
    expect((await member.rpc("set_contact_status", { p_champion_id: champion, p_status: "champion" })).error).toBeNull();
    return { account, dock, champion };
  }

  const board = async (accountId: string) =>
    (await approver.from("v_lead_board").select("lead_state, board_column, lead_id, disqualify_reason").eq("account_id", accountId).maybeSingle()).data;

  it("disqualifies a Tier 3 account with no MQL: disqualified on v_lead_board, audited, idempotent", async () => {
    const account = await agency(false);
    expect(await board(account)).toBeNull(); // not scored → not on the board before
    const id = expectData(await approver.rpc("disqualify_account", { p_account_id: account, p_reason: "other", p_note: "Competitor customer" }), "disqualify_account");
    const row = expectData(await svc.from("lead").select("status, disqualify_reason, champion_id, first_signal_claim_id, qualified_by_user_id, disqualified_by").eq("id", id).single(), "lead");
    expect(row).toMatchObject({ status: "disqualified", disqualify_reason: "other", champion_id: null, first_signal_claim_id: null, qualified_by_user_id: null });
    expect(row.disqualified_by).toBeTruthy();
    expect(await board(account)).toMatchObject({ lead_state: "disqualified", board_column: "not_now", lead_id: id, disqualify_reason: "other" });
    const audit = expectData(await svc.from("audit_log").select("field, new_value, actor_source, reason").eq("entity_table", "lead").eq("entity_id", id), "audit");
    expect(audit).toEqual([expect.objectContaining({ field: "status", new_value: "disqualified", actor_source: "ui", reason: "other: Competitor customer" })]);
    // A second click keeps the first decision.
    expect(expectData(await approver.rpc("disqualify_account", { p_account_id: account, p_reason: "wrong_unit" }), "again")).toBe(id);
  });

  it("refuses a member and anon, a missing note on Other, and an unknown reason", async () => {
    const account = await agency();
    const m = await member.rpc("disqualify_account", { p_account_id: account, p_reason: "wrong_unit" });
    expect(m.error?.code).toBe("42501");
    const a = await anonClient().rpc("disqualify_account", { p_account_id: account, p_reason: "wrong_unit" });
    expect(a.error).not.toBeNull();
    expect((await approver.rpc("disqualify_account", { p_account_id: account, p_reason: "other" })).error?.hint).toBe("note");
    expect((await approver.rpc("disqualify_account", { p_account_id: account, p_reason: "undone" })).error?.hint).toBe("reason");
    expect((await svc.from("lead").select("id").eq("account_id", account)).data).toEqual([]);
  });

  it("closes an open MQL instead of adding a row", async () => {
    const c = await candidate();
    const lead = expectData(await approver.rpc("qualify_lead", { p_account_id: c.account, p_champion_id: c.champion, p_dock_claim_id: c.dock }), "qualify");
    expect(expectData(await approver.rpc("disqualify_account", { p_account_id: c.account, p_reason: "existing_relationship" }), "disqualify")).toBe(lead);
    expect(expectData(await svc.from("lead").select("id, status").eq("account_id", c.account), "leads")).toEqual([{ id: lead, status: "disqualified" }]);
  });

  it("a person can still qualify later; automation cannot until a person undoes it", async () => {
    const c = await candidate();
    expect((await board(c.account))?.lead_state).toBe("candidate");
    const dq = expectData(await approver.rpc("disqualify_account", { p_account_id: c.account, p_reason: "wrong_unit" }), "disqualify");
    expect((await board(c.account))?.lead_state).toBe("disqualified");

    if (bot) {
      const refused = await bot.rpc("qualify_lead", { p_account_id: c.account, p_champion_id: c.champion, p_dock_claim_id: c.dock, p_note: "Qualified automatically" });
      expect(refused.error?.hint).toBe("disqualified");
      expect((await bot.rpc("disqualify_account", { p_account_id: c.account, p_reason: "wrong_unit" })).error?.code).toBe("42501");
    }

    // Undo: member refused; approver lifts it, the board goes back to the computed state.
    expect((await member.rpc("undo_disqualify", { p_lead_id: dq })).error?.code).toBe("42501");
    expect((await approver.rpc("undo_disqualify", { p_lead_id: dq, p_note: "Back in scope" })).error).toBeNull();
    expect((await board(c.account))?.lead_state).toBe("candidate");
    const undone = expectData(await svc.from("lead").select("status, disqualify_undone_at, disqualify_undone_by").eq("id", dq).single(), "undone");
    expect(undone.status).toBe("disqualified");
    expect(undone.disqualify_undone_at).toBeTruthy();
    const audit = expectData(await svc.from("audit_log").select("field, reason").eq("entity_table", "lead").eq("entity_id", dq).eq("field", "disqualify_undone_at"), "audit");
    expect(audit).toEqual([{ field: "disqualify_undone_at", reason: "Back in scope" }]);

    // Disqualify again, then a person qualifies by hand: a new open lead row wins on the board.
    const dq2 = expectData(await approver.rpc("disqualify_account", { p_account_id: c.account, p_reason: "wrong_unit" }), "disqualify again");
    expect(dq2).not.toBe(dq);
    const lead = expectData(await approver.rpc("qualify_lead", { p_account_id: c.account, p_champion_id: c.champion, p_dock_claim_id: c.dock }), "person qualify");
    expect(await board(c.account)).toMatchObject({ lead_state: "mql", lead_id: lead });
  });

  it.skipIf(!process.env.AUTO_ACCEPT_PASSWORD)("after a person's Undo, automation may qualify again", async () => {
    if (!bot) throw new Error(`sign-in as ${BOT_EMAIL} failed`);
    const c = await candidate();
    const dq = expectData(await approver.rpc("disqualify_account", { p_account_id: c.account, p_reason: "champion_unreachable" }), "disqualify");
    expect((await approver.rpc("undo_disqualify", { p_lead_id: dq })).error).toBeNull();
    const q = await bot.rpc("qualify_lead", { p_account_id: c.account, p_champion_id: c.champion, p_dock_claim_id: c.dock, p_note: "Qualified automatically" });
    expect(q.error).toBeNull();
    // An automatic MQL a person undid ('undone') stays final: no Undo of that, and automation stays refused.
    expect((await approver.rpc("disqualify_lead", { p_lead_id: q.data ?? "", p_reason: "other", p_note: "test close" })).error).toBeNull();
    const svcUpdate = await svc.from("lead").update({ disqualify_reason: "undone", disqualify_note: "test" }).eq("id", q.data ?? "");
    expect(svcUpdate.error).toBeNull();
    expect((await approver.rpc("undo_disqualify", { p_lead_id: q.data ?? "" })).error?.hint).toBe("undone_batch");
    expect((await bot.rpc("qualify_lead", { p_account_id: c.account, p_champion_id: c.champion, p_dock_claim_id: c.dock })).error?.hint).toBe("disqualified");
  });

  it("refuses a lead row with no champion unless it is disqualified (CHECK)", async () => {
    const account = await agency();
    const ins = await svc.from("lead").insert({ account_id: account, status: "qualified" });
    expect(ins.error?.code).toBe("23514");
  });
});
