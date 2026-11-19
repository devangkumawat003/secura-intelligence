import { createClient } from "@supabase/supabase-js";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Database } from "@/shared/db/types";
import { addEvidence, addItem, anonClient, cleanupRun, expectData, newAccount, newClaim, newPerson, readClaim, runDbTests, serviceClient, signInAs, token, type Db } from "./helpers";

/**
 * S-local-96: a contact status from a rule. The Auto-accept user sets Champion / Decision maker from an accepted fact
 * (`p_basis_claim_id`, origin `rule`) only inside a batch; never over a person's status, never over Not relevant,
 * never lower; Undo restores what was there. Every row lives on the test country ZZ (cleanupRun).
 */
const BOT_EMAIL = "auto-accept@flytbase.com";
const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? process.env.SUPABASE_ANON_KEY ?? "";
const noSession = { persistSession: false, autoRefreshToken: false };
const botReady = runDbTests && !!process.env.AUTO_ACCEPT_PASSWORD;

describe.skipIf(!botReady)("S-local-96 contact status from a rule", { timeout: 240_000 }, () => {
  let member: Db;
  let approver: Db;
  let bot: Db;
  let botToken = "";
  const svc = serviceClient();
  const forBatch = (batchId: string): Db =>
    createClient<Database>(url, key, { auth: noSession, global: { headers: { Authorization: `Bearer ${botToken}`, "x-accept-batch": batchId } } });

  beforeAll(async () => {
    [member, approver] = await Promise.all([signInAs("member"), signInAs("approver")]);
    bot = createClient<Database>(url, key, { auth: noSession });
    const { data, error } = await bot.auth.signInWithPassword({ email: BOT_EMAIL, password: process.env.AUTO_ACCEPT_PASSWORD ?? "" });
    if (error || !data.session) throw new Error(`sign-in as ${BOT_EMAIL} failed: ${error?.message}`);
    botToken = data.session.access_token;
  }, 30_000);

  afterAll(async () => {
    await cleanupRun();
  }, 240_000);

  /** A person with a current job and a role fact at a fresh agency: Likely from a Strong page, Verified from a Primary one. */
  async function setup(tier: "strong" | "primary", value: Record<string, unknown> = { roleTitle: "korpschef", proofType: "quoted" }) {
    const account = await newAccount(member);
    expect((await member.rpc("set_dfr_profile", { p_account_id: account, p_agency_type: "police_local" })).error).toBeNull();
    const personId = await newPerson(member);
    const job = expectData(await member.rpc("add_employment", { p_person_id: personId, p_account_id: account, p_title: "korpschef" }), "add_employment");
    const claim = await newClaim(member, { p_claim_type: "person_role", p_subject_account_id: account, p_subject_person_id: personId, p_value: value as never });
    const page = await addItem(member, `sl96/${token()}`, tier, undefined, new Date().toISOString().slice(0, 10));
    await addEvidence(member, claim, page.item_id, "supports", "Korpschef X said the zone will look at drones.");
    return { account, personId, job, claim };
  }
  const begin = async (account: string) => expectData(await bot.rpc("begin_accept_batch", { p_account_id: account }), "begin_accept_batch");

  it("anon cannot call; a person cannot set a status from a fact outside a batch", async () => {
    const s = await setup("strong");
    expect((await readClaim(member, s.claim)).confidence).toBe("likely");
    const anon = anonClient();
    expect((await anon.rpc("add_contact", { p_person_id: s.personId, p_account_id: s.account, p_status: "decision_maker", p_basis_claim_id: s.claim })).error).not.toBeNull();
    const r = await member.rpc("add_contact", { p_person_id: s.personId, p_account_id: s.account, p_status: "decision_maker", p_basis_claim_id: s.claim });
    expect(r.error?.hint).toBe("not_auto_accept");
  });

  it("the bot sets Decision maker from a Likely title fact (origin rule); Undo restores Not checked yet", async () => {
    const s = await setup("strong");
    const batch = await begin(s.account);
    const b = forBatch(batch);
    const championId = expectData(
      await b.rpc("add_contact", { p_person_id: s.personId, p_account_id: s.account, p_status: "decision_maker", p_reason: "Set automatically: test", p_basis_claim_id: s.claim }),
      "bot add_contact",
    );
    const ch = expectData(await svc.from("champion").select("contact_status, contact_status_origin, contact_status_accept_batch_id").eq("id", championId).single(), "champion");
    expect(ch).toEqual({ contact_status: "decision_maker", contact_status_origin: "rule", contact_status_accept_batch_id: batch });
    const audit = expectData(await svc.from("audit_log").select("reason").eq("entity_table", "champion").eq("entity_id", championId).eq("field", "contact_status").eq("accept_batch_id", batch), "audit");
    expect(audit[0]?.reason).toBe(`Set automatically: test (fact ${s.claim})`);

    // Champion needs a Verified proof: refused on a Likely fact (S-local-33 guard).
    expect((await b.rpc("set_contact_status", { p_champion_id: championId, p_status: "champion", p_basis_claim_id: s.claim })).error?.hint).toBe("no_verified_proof");
    // Never the same or lower.
    expect((await b.rpc("set_contact_status", { p_champion_id: championId, p_status: "decision_maker", p_basis_claim_id: s.claim })).error?.hint).toBe("not_higher");

    expect(expectData(await bot.rpc("finish_accept_batch", { p_batch_id: batch }), "finish")).toBeGreaterThanOrEqual(1);
    expect(expectData(await approver.rpc("undo_accept_batch", { p_batch_id: batch, p_reason: "not the head" }), "undo")).toBeGreaterThanOrEqual(1);
    const after = expectData(await svc.from("champion").select("contact_status, contact_status_origin").eq("id", championId).single(), "after");
    expect(after).toEqual({ contact_status: null, contact_status_origin: null });
  });

  it("Champion from a Verified running fact", async () => {
    const s = await setup("primary", { roleTitle: "hoofdinspecteur", proofType: "quoted", championRole: "running" });
    expect((await readClaim(member, s.claim)).confidence).toBe("verified");
    const b = forBatch(await begin(s.account));
    const championId = expectData(await b.rpc("add_contact", { p_person_id: s.personId, p_account_id: s.account, p_status: "champion", p_basis_claim_id: s.claim }), "bot add_contact");
    const ch = expectData(await svc.from("champion").select("contact_status, contact_status_origin, evidence_claim_id").eq("id", championId).single(), "champion");
    expect(ch).toEqual({ contact_status: "champion", contact_status_origin: "rule", evidence_claim_id: s.claim });
  });

  it("never over a person's status, never over Not relevant, never from another person's fact", async () => {
    const s = await setup("strong");
    const championId = expectData(await member.rpc("add_contact", { p_person_id: s.personId, p_account_id: s.account, p_status: "drone_advocate" }), "member add_contact");
    const b = forBatch(await begin(s.account));
    expect((await b.rpc("set_contact_status", { p_champion_id: championId, p_status: "decision_maker", p_basis_claim_id: s.claim })).error?.hint).toBe("set_by_person");

    const other = await setup("strong");
    const b2 = forBatch(await begin(other.account));
    expect((await b2.rpc("add_contact", { p_person_id: other.personId, p_account_id: other.account, p_status: "decision_maker", p_basis_claim_id: s.claim })).error?.hint).toBe("basis_fact");
    expect((await b2.rpc("add_contact", { p_person_id: other.personId, p_account_id: other.account, p_status: "drone_advocate", p_basis_claim_id: other.claim })).error?.code).toBe("22023");
  });
});
