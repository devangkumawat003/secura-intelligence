import { createClient } from "@supabase/supabase-js";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Database } from "@/shared/db/types";
import { addItem, anonClient, cleanupRun, created, expectData, loose, newAccount, newClaim, newPerson, readClaim, runDbTests, serviceClient, signInAs, token, type Db } from "./helpers";

/**
 * S-local-97: a kept event talk becomes a fact through the review screen's path, as the Auto-accept user in a batch:
 * propose_answer (import) → create_claim + add_evidence → decide_answer → the thought-leadership override →
 * link_appearance_proof. Undo archives the fact, marks the answer undone, and the talk is never proposed again.
 */
const BOT_EMAIL = "auto-accept@flytbase.com";
const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? process.env.SUPABASE_ANON_KEY ?? "";
const noSession = { persistSession: false, autoRefreshToken: false };
const botReady = runDbTests && !!process.env.AUTO_ACCEPT_PASSWORD;

describe.skipIf(!botReady)("S-local-97 event talk facts", { timeout: 240_000 }, () => {
  let member: Db;
  let approver: Db;
  let bot: Db;
  let botToken = "";
  const svc = serviceClient();
  const mine = { series: new Set<string>(), editions: new Set<string>() };
  let edition = "";
  const forBatch = (batchId: string): Db =>
    createClient<Database>(url, key, { auth: noSession, global: { headers: { Authorization: `Bearer ${botToken}`, "x-accept-batch": batchId } } });

  beforeAll(async () => {
    [member, approver] = await Promise.all([signInAs("member"), signInAs("approver")]);
    bot = createClient<Database>(url, key, { auth: noSession });
    const { data, error } = await bot.auth.signInWithPassword({ email: BOT_EMAIL, password: process.env.AUTO_ACCEPT_PASSWORD ?? "" });
    if (error || !data.session) throw new Error(`sign-in as ${BOT_EMAIL} failed: ${error?.message}`);
    botToken = data.session.access_token;
    const series = expectData(await member.rpc("create_event_series", { p_name: `Drone Day ${token()}`, p_usual_month: 3 }), "series");
    mine.series.add(series);
    edition = expectData(await member.rpc("create_edition", { p_series_id: series, p_edition_label: "2026", p_year: 2026 }), "edition");
    mine.editions.add(edition);
  }, 60_000);

  afterAll(async () => {
    const s = loose(svc);
    const a = expectData(await s.from("event_appearance").select("id").in("edition_id", [...mine.editions]), "a").map((r: { id: string }) => r.id);
    const ids = [...a, ...mine.editions, ...mine.series];
    if (ids.length) await s.from("audit_log").delete().in("entity_id", ids);
    await s.from("event_appearance").delete().in("edition_id", [...mine.editions]);
    await s.from("event_edition").delete().in("id", [...mine.editions]);
    await s.from("event_series").delete().in("id", [...mine.series]);
    await cleanupRun();
  }, 240_000);

  const words = "Jan Test, korpschef, spreekt over het droneteam van de zone.";
  async function setup() {
    const account = await newAccount(member);
    expect((await member.rpc("set_dfr_profile", { p_account_id: account, p_agency_type: "police_local" })).error).toBeNull();
    const personId = await newPerson(member);
    expectData(await member.rpc("add_employment", { p_person_id: personId, p_account_id: account, p_title: "korpschef" }), "add_employment");
    const page = (await addItem(member, `sl97/${token()}`, "strong")).item_id;
    const appearance = expectData(
      await member.rpc("add_appearance", { p_person_id: personId, p_edition_id: edition, p_role: "speaker", p_source_item_id: page, p_words: words }),
      "add_appearance",
    );
    return { account, personId, page, appearance };
  }

  it("link_appearance_proof: anon refused; only a live fact of the same person; once", async () => {
    const s = await setup();
    const fake = "00000000-0000-4000-8000-000000000000";
    expect((await anonClient().rpc("link_appearance_proof", { p_appearance_id: s.appearance, p_claim_id: fake })).error).not.toBeNull();
    const other = await newPerson(member);
    const otherFact = await newClaim(member, { p_claim_type: "person_role", p_subject_account_id: s.account, p_subject_person_id: other, p_value: { roleTitle: "x", proofType: "quoted" } });
    expect((await member.rpc("link_appearance_proof", { p_appearance_id: s.appearance, p_claim_id: otherFact })).error?.hint).toBe("basis_fact");
    const own = await newClaim(member, { p_claim_type: "appearance", p_subject_account_id: s.account, p_subject_person_id: s.personId, p_value: { summary: "Speaker at Drone Day" } });
    expect((await member.rpc("link_appearance_proof", { p_appearance_id: s.appearance, p_claim_id: own })).error).toBeNull();
    expect((await member.rpc("link_appearance_proof", { p_appearance_id: s.appearance, p_claim_id: own })).error).toBeNull(); // same fact: no-op
    expect((await member.rpc("link_appearance_proof", { p_appearance_id: s.appearance, p_claim_id: otherFact })).error?.hint).toBe("already_proved");
    expect(expectData(await svc.from("event_appearance").select("evidence_claim_id").eq("id", s.appearance).single(), "app").evidence_claim_id).toBe(own);
  });

  it("the bot writes a talk fact in a batch (Verified by the thought-leadership override); Undo archives it and it is never proposed again", async () => {
    const s = await setup();
    const batch = expectData(await bot.rpc("begin_accept_batch", { p_account_id: s.account }), "begin");
    const b = forBatch(batch);
    const value = { proofType: "speaking", appearanceId: s.appearance };
    const propose = () =>
      b.rpc("propose_answer", {
        p_account_id: s.account, p_question: "people", p_field: "proofType", p_value: value, p_words: words, p_source_item_id: s.page,
        p_quote_start: 0, p_quote_end: words.length, p_origin: "import", p_person_id: s.personId, p_group_key: `event:${s.appearance}:talk`,
      });
    const answer = expectData(await propose(), "propose");
    const claim = expectData(await b.rpc("create_claim", { p_claim_type: "appearance", p_subject_account_id: s.account, p_subject_person_id: s.personId, p_value: { summary: "Speaker at Drone Day 2026" } }), "create_claim");
    created.claims.add(claim);
    expectData(await b.rpc("add_evidence", { p_claim_id: claim, p_source_item_id: s.page, p_quote: words, p_captured_via: "manual" }), "add_evidence");
    expect((await readClaim(member, claim)).confidence).toBe("likely");
    expect((await b.rpc("decide_answer", { p_answer_id: answer, p_status: "accepted", p_claim_id: claim })).error).toBeNull();
    expect((await b.rpc("set_confidence_override", { p_claim_id: claim, p_override: "verified", p_reason: "Thought leadership (owner, 18 Nov 2026)" })).error).toBeNull();
    expect((await b.rpc("link_appearance_proof", { p_appearance_id: s.appearance, p_claim_id: claim })).error).toBeNull();
    const c = await readClaim(member, claim);
    expect(c.confidence_override ?? c.confidence).toBe("verified");
    expectData(await bot.rpc("finish_accept_batch", { p_batch_id: batch }), "finish");
    const kinds = expectData(await approver.from("v_auto_accept_item").select("kind, ref_id").eq("batch_id", batch), "items");
    expect(kinds.some((k) => k.kind === "fact" && k.ref_id === claim)).toBe(true);

    expect(expectData(await approver.rpc("undo_accept_batch", { p_batch_id: batch, p_reason: "not a drone talk" }), "undo")).toBeGreaterThanOrEqual(1);
    expect(expectData(await svc.from("claim").select("status").eq("id", claim).single(), "claim").status).toBe("archived");
    expect(expectData(await svc.from("research_answer").select("status").eq("id", answer).single(), "answer").status).toBe("undone");
    const again = await member.rpc("propose_answer", {
      p_account_id: s.account, p_question: "people", p_field: "proofType", p_value: value, p_words: words, p_source_item_id: s.page,
      p_quote_start: 0, p_quote_end: words.length, p_origin: "import", p_person_id: s.personId,
    });
    expect(again.error).toBeNull();
    expect(again.data).toBeNull();
  });
});
