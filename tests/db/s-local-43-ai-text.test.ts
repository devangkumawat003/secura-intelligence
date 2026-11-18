import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { anonClient, cleanupRun, expectData, loose, newAccount, newPerson, runDbTests, serviceClient, signInAs, token, type Db } from "./helpers";

/**
 * S-local-43 (V7-10 AI text fields): the cache tables are read-only to the
 * app and invisible to anon; only the service role or an approver/admin
 * (`ai.write`) writes AI text; the personal fields of a campaign contact are
 * proposed by AI, approved (or rewritten) by a person, never overwritten by
 * AI once approved, and a contact is Ready only after approval.
 */

const mine = { accounts: new Set<string>(), persons: new Set<string>(), campaigns: new Set<string>() };

async function cleanup() {
  if (!runDbTests) return;
  const svc = loose(serviceClient());
  if (mine.campaigns.size) {
    const { data } = await svc.from("campaign_contact").select("id").in("campaign_id", [...mine.campaigns]);
    const ccIds = (data ?? []).map((r: { id: string }) => r.id);
    if (ccIds.length) await svc.from("audit_log").delete().in("entity_id", ccIds);
    await svc.from("audit_log").delete().in("entity_id", [...mine.campaigns]);
    await svc.from("campaign_contact").delete().in("campaign_id", [...mine.campaigns]);
    await svc.from("campaign").delete().in("id", [...mine.campaigns]);
  }
  if (mine.accounts.size) {
    await svc.from("account_brief").delete().in("account_id", [...mine.accounts]);
    await svc.from("audit_log").delete().eq("entity_table", "account_brief").in("entity_id", [...mine.accounts]);
  }
  if (mine.persons.size) {
    await svc.from("contact_summary").delete().in("person_id", [...mine.persons]);
    await svc.from("person_email").delete().in("person_id", [...mine.persons]);
  }
  await cleanupRun();
}

describe.skipIf(!runDbTests)("S-local-43 AI text fields", { timeout: 90_000 }, () => {
  let member: Db;
  let approver: Db;

  beforeAll(async () => {
    [member, approver] = await Promise.all([signInAs("member"), signInAs("approver")]);
  }, 30_000);
  afterAll(cleanup, 120_000);

  it("anon reads no cache table and cannot write", async () => {
    const anon = anonClient();
    for (const t of ["account_brief", "contact_summary", "country_summary", "event_why_go", "signal_summary"]) {
      const { data } = await loose(anon).from(t).select("*").limit(1);
      expect(data ?? []).toEqual([]);
    }
    const r = await anon.rpc("save_ai_text", { p_kind: "country_summary", p_key: "ZZ", p_fields: {}, p_cited: [], p_input_hash: "x", p_ai_run_id: null as unknown as string });
    expect(r.error).not.toBeNull();
  });

  it("only an approver (ai.write) or a job writes AI text; it is readable by every signed-in person", async () => {
    const account = await newAccount(approver);
    mine.accounts.add(account);
    const denied = await member.rpc("save_ai_text", { p_kind: "account_brief", p_key: account, p_fields: { summary: "x" }, p_cited: [], p_input_hash: "h1", p_ai_run_id: null as unknown as string });
    expect(denied.error?.code).toBe("42501");
    const ok = await approver.rpc("save_ai_text", { p_kind: "account_brief", p_key: account, p_fields: { summary: "Runs docks." }, p_cited: [], p_input_hash: "h1", p_ai_run_id: null as unknown as string });
    expect(ok.error).toBeNull();
    const again = await approver.rpc("save_ai_text", { p_kind: "account_brief", p_key: account, p_fields: { summary: "Runs two docks." }, p_cited: [], p_input_hash: "h2", p_ai_run_id: null as unknown as string });
    expect(again.error).toBeNull();
    const row = (await member.from("account_brief").select("fields, input_hash").eq("account_id", account).single()).data;
    expect(row).toEqual({ fields: { summary: "Runs two docks." }, input_hash: "h2" });
    // Direct writes are refused (RLS + revoked grants).
    expect((await loose(approver).from("account_brief").update({ input_hash: "x" }).eq("account_id", account).select()).data ?? []).toEqual([]);
    expect((await approver.rpc("save_ai_text", { p_kind: "nonsense", p_key: account, p_fields: {}, p_cited: [], p_input_hash: "h", p_ai_run_id: null as unknown as string })).error?.code).toBe("22023");
  });

  it("an empty contact summary is stored as null text (nothing to show)", async () => {
    const person = await newPerson(approver);
    mine.persons.add(person);
    expect((await approver.rpc("save_ai_text", { p_kind: "contact_summary", p_key: person, p_fields: { text: null }, p_cited: [], p_input_hash: "e", p_ai_run_id: null as unknown as string })).error).toBeNull();
    expect((await member.from("contact_summary").select("text").eq("person_id", person).single()).data?.text).toBeNull();
  });

  it("personal fields: AI proposes, a person approves; Ready only after approval; AI never overwrites an approved pair", async () => {
    const account = await newAccount(approver, { country: "US" });
    const person = await newPerson(approver, `Chief ${token()}`);
    mine.accounts.add(account);
    mine.persons.add(person);
    const svc = loose(serviceClient());
    expect((await svc.from("person_email").insert({ person_id: person, email: `zz-${token()}@example.invalid`, status: "valid", verified_at: new Date().toISOString() })).error).toBeNull();
    const campaign = expectData(await member.rpc("create_campaign", { p_name: `ZZ campaign ${token()}`, p_audience_view_id: null as unknown as string, p_audience_account_id: account }), "create_campaign");
    mine.campaigns.add(campaign);
    expect((await member.rpc("set_campaign_contacts", { p_campaign_id: campaign, p_contacts: [{ person_id: person, account_id: account }] })).error).toBeNull();
    const cc = (await member.from("v_campaign_contact").select("id, sending_state, personal_status").eq("campaign_id", campaign).single()).data;
    expect(cc?.sending_state).toBe("needs_approval");
    const ccId = cc?.id ?? "";

    expect(expectData(await serviceClient().rpc("save_personal_fields", { p_campaign_contact_id: ccId, p_opening_line: "Your service runs two docks.", p_why_now: "", p_cited: [], p_input_hash: "p1", p_ai_run_id: null as unknown as string }), "save_personal_fields")).toBe(true);
    let row = (await member.from("v_campaign_contact").select("opening_line, why_now, personal_status, personal_origin, sending_state").eq("id", ccId).single()).data;
    expect(row).toMatchObject({ opening_line: "Your service runs two docks.", why_now: null, personal_status: "proposed", personal_origin: "ai", sending_state: "needs_approval" });

    // Approving unchanged keeps the AI origin; the contact becomes Ready.
    expect((await member.rpc("approve_personal_fields", { p_campaign_contact_id: ccId, p_opening_line: "Your service runs two docks.", p_why_now: "" })).error).toBeNull();
    row = (await member.from("v_campaign_contact").select("opening_line, why_now, personal_status, personal_origin, sending_state").eq("id", ccId).single()).data;
    expect(row).toMatchObject({ personal_status: "approved", personal_origin: "ai", sending_state: "ready" });

    // A person always wins: the AI cannot replace an approved pair.
    expect(expectData(await serviceClient().rpc("save_personal_fields", { p_campaign_contact_id: ccId, p_opening_line: "Other", p_why_now: "Other", p_cited: [], p_input_hash: "p2", p_ai_run_id: null as unknown as string }), "save_personal_fields")).toBe(false);

    // Editing makes it the person's own words.
    expect((await member.rpc("approve_personal_fields", { p_campaign_contact_id: ccId, p_opening_line: "Your two docks at Kiel.", p_why_now: "" })).error).toBeNull();
    expect((await member.from("v_campaign_contact").select("personal_origin, opening_line").eq("id", ccId).single()).data).toEqual({ personal_origin: "manual", opening_line: "Your two docks at Kiel." });

    expect((await member.rpc("reject_personal_fields", { p_campaign_contact_id: ccId })).error).toBeNull();
    expect((await member.from("v_campaign_contact").select("personal_status, opening_line, sending_state").eq("id", ccId).single()).data).toEqual({ personal_status: null, opening_line: null, sending_state: "needs_approval" });
    expect((await anonClient().rpc("approve_personal_fields", { p_campaign_contact_id: ccId, p_opening_line: "x", p_why_now: "" })).error).not.toBeNull();
  });
});
