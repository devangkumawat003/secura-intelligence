import { createClient } from "@supabase/supabase-js";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Database } from "@/shared/db/types";
import {
  addEvidence,
  addItem,
  addMention,
  anonClient,
  cleanupRun,
  created,
  expectData,
  loose,
  newAccount,
  newClaim,
  newPerson,
  readClaim,
  runDbTests,
  serviceClient,
  signInAs,
  token,
  type Db, setScore } from "./helpers";

/**
 * S-local-51 (owner decision 23): the Auto-accept user writes through the same RPCs a person uses,
 * with its batch in the `x-accept-batch` header; Undo restores what was there before, Keep is final.
 * Every row lives on the test country ZZ and is removed by cleanupRun (helpers also delete the batches).
 */
const BOT_EMAIL = "auto-accept@flytbase.com";
const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const key = process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? process.env.SUPABASE_ANON_KEY ?? "";
const noSession = { persistSession: false, autoRefreshToken: false };
const botReady = runDbTests && !!process.env.AUTO_ACCEPT_PASSWORD;

describe.skipIf(!botReady)("S-local-51 auto-accept with undo", { timeout: 240_000 }, () => {
  let member: Db;
  let approver: Db;
  let bot: Db;
  let botToken = "";
  const svc = serviceClient();

  /** The bot's client writing for one batch (the job does the same). */
  const forBatch = (batchId: string): Db =>
    createClient<Database>(url, key, { auth: noSession, global: { headers: { Authorization: `Bearer ${botToken}`, "x-accept-batch": batchId } } });

  beforeAll(async () => {
    [member, approver] = await Promise.all([signInAs("member"), signInAs("approver")]);
    bot = createClient<Database>(url, key, { auth: noSession });
    const { data, error } = await bot.auth.signInWithPassword({ email: BOT_EMAIL, password: process.env.AUTO_ACCEPT_PASSWORD ?? "" });
    if (error || !data.session) throw new Error(`sign-in as ${BOT_EMAIL} failed (run scripts/dev/create-auto-accept-user.ts): ${error?.message}`);
    botToken = data.session.access_token;
  }, 30_000);

  afterAll(async () => {
    await cleanupRun();
  }, 240_000);

  async function agency() {
    const id = await newAccount(member);
    expect((await member.rpc("set_dfr_profile", { p_account_id: id, p_agency_type: "police_local" })).error).toBeNull();
    await setScore(member, id);
    return id;
  }
  /** A person at the agency with a Verified role fact (proof), an unverified job, a risky email and status Drone advocate. */
  async function contact(account: string) {
    const personId = await newPerson(member);
    const job = expectData(await member.rpc("add_employment", { p_person_id: personId, p_account_id: account, p_title: "Captain" }), "add_employment");
    const email = expectData(await member.rpc("add_person_email", { p_person_id: personId, p_email: `${token()}@agency.invalid`, p_status: "risky" }), "add_person_email");
    const role = await newClaim(member, { p_claim_type: "person_role", p_subject_account_id: account, p_subject_person_id: personId, p_value: { roleTitle: "Drone program lead", proofType: "quoted" } });
    const page = await addItem(member, `sl51/role/${token()}`, "primary");
    await addEvidence(member, role, page.item_id, "supports", "Captain X leads our drone program.");
    const championId = expectData(await member.rpc("add_contact", { p_person_id: personId, p_account_id: account, p_status: "drone_advocate" }), "add_contact");
    return { personId, job, email, championId };
  }
  async function answer(db: Db, account: string, itemId: string, field = "vendor", value: unknown = { vendor: "DJI" }) {
    return expectData(
      await db.rpc("propose_answer", {
        p_account_id: account, p_question: "dock", p_field: field, p_value: value as never, p_words: "The agency operates one DJI Dock 3.",
        p_source_item_id: itemId, p_quote_start: 0, p_quote_end: 10, p_origin: "manual",
      }),
      "propose_answer",
    );
  }
  async function begin(account: string) {
    return expectData(await bot.rpc("begin_accept_batch", { p_account_id: account }), "begin_accept_batch");
  }
  /** As the bot for a batch: a dock fact from a Primary page, and the answer accepted with it. */
  async function botFact(b: Db, account: string, answerId: string, itemId: string) {
    const claim = expectData(await b.rpc("create_claim", { p_claim_type: "dock_deployment", p_subject_account_id: account, p_value: { vendor: "DJI", model: "Dock 3", count: 1 } }), "bot create_claim");
    created.claims.add(claim);
    expectData(await b.rpc("add_evidence", { p_claim_id: claim, p_source_item_id: itemId, p_quote: "The agency operates one DJI Dock 3.", p_captured_via: "ai_extract" }), "bot add_evidence");
    expect((await b.rpc("decide_answer", { p_answer_id: answerId, p_status: "accepted", p_claim_id: claim })).error).toBeNull();
    return claim;
  }
  async function items(batch: string) {
    const { data, error } = await approver.from("v_auto_accept_item").select("kind, ref_id, review_state, answer_ids").eq("batch_id", batch);
    if (error) throw new Error(error.message);
    return data ?? [];
  }

  it("anon reads no batch and cannot keep or undo; only the Auto-accept user opens a batch", async () => {
    const anon = anonClient();
    const read = await loose(anon).from("auto_accept_batch").select("id").limit(1);
    expect(read.error !== null || (read.data ?? []).length === 0).toBe(true);
    const items = await loose(anon).from("v_auto_accept_item").select("batch_id").limit(1);
    expect(items.error !== null || (items.data ?? []).length === 0).toBe(true);
    const fake = "00000000-0000-4000-8000-000000000000";
    expect((await anon.rpc("undo_accept_batch", { p_batch_id: fake, p_reason: "x" })).error).not.toBeNull();
    expect((await anon.rpc("keep_accept_batch", { p_batch_id: fake })).error).not.toBeNull();
    const account = await newAccount(member);
    const refused = await member.rpc("begin_accept_batch", { p_account_id: account });
    expect(refused.error?.code).toBe("42501");
  });

  it("accept as the bot, then Undo restores fact, evidence, contact status, email, job check and MQL exactly; the answer is never proposed again", async () => {
    const a = await agency();
    const c = await contact(a);
    const page = await addItem(member, `sl51/dock/${token()}`, "primary", undefined, new Date().toISOString().slice(0, 10)); // S-local-64: dated proof
    const ans = await answer(member, a, page.item_id);
    const before = {
      champion: expectData(await svc.from("champion").select("contact_status, contact_status_origin, contact_status_set_by, contact_status_set_at, evidence_claim_id").eq("id", c.championId).single(), "champion"),
      email: expectData(await svc.from("person_email").select("status, verified_by, verified_at").eq("id", c.email).single(), "email"),
      job: expectData(await svc.from("employment").select("last_verified_at, verified_by_claim_id").eq("id", c.job).single(), "job"),
    };

    const batch = await begin(a);
    const b = forBatch(batch);
    const claim = await botFact(b, a, ans, page.item_id);
    expect((await readClaim(member, claim)).confidence).toBe("verified");
    expect((await b.rpc("set_contact_status", { p_champion_id: c.championId, p_status: "decision_maker", p_reason: "Accepted automatically" })).error).toBeNull();
    expect((await b.rpc("set_email_status", { p_email_id: c.email, p_status: "valid" })).error).toBeNull();
    expect((await b.rpc("verify_employment", { p_employment_id: c.job })).error).toBeNull();
    const lead = expectData(await b.rpc("qualify_lead", { p_account_id: a, p_champion_id: c.championId, p_dock_claim_id: claim, p_note: "Qualified automatically" }), "bot qualify_lead");
    expect(expectData(await bot.rpc("finish_accept_batch", { p_batch_id: batch }), "finish")).toBe(5);

    // Tagged rows and job audit rows.
    expect(expectData(await svc.from("claim").select("accept_batch_id").eq("id", claim).single(), "claim").accept_batch_id).toBe(batch);
    expect(expectData(await svc.from("research_answer").select("status, accept_batch_id").eq("id", ans).single(), "answer")).toEqual({ status: "accepted", accept_batch_id: batch });
    expect(expectData(await svc.from("lead").select("accept_batch_id").eq("id", lead).single(), "lead").accept_batch_id).toBe(batch);
    const audit = expectData(await svc.from("audit_log").select("actor_source").eq("accept_batch_id", batch), "audit");
    expect(audit.length).toBeGreaterThan(5);
    expect(audit.every((r) => r.actor_source === "job")).toBe(true);
    expect((await items(batch)).map((i) => i.kind).sort()).toEqual(["contact_status", "email", "employment", "fact", "lead"]);

    // A member may not close an MQL; the approver undoes the batch.
    expect((await member.rpc("undo_accept_batch", { p_batch_id: batch, p_reason: "wrong agency" })).error?.code).toBe("42501");
    expect(expectData(await approver.rpc("undo_accept_batch", { p_batch_id: batch, p_reason: "wrong agency" }), "undo")).toBe(5);

    const after = {
      champion: expectData(await svc.from("champion").select("contact_status, contact_status_origin, contact_status_set_by, contact_status_set_at, evidence_claim_id").eq("id", c.championId).single(), "champion"),
      email: expectData(await svc.from("person_email").select("status, verified_by, verified_at").eq("id", c.email).single(), "email"),
      job: expectData(await svc.from("employment").select("last_verified_at, verified_by_claim_id").eq("id", c.job).single(), "job"),
    };
    expect(after.champion).toEqual(before.champion);
    expect(after.email).toEqual(before.email);
    expect(after.job).toEqual(before.job);
    expect(expectData(await svc.from("claim").select("status").eq("id", claim).single(), "claim").status).toBe("archived");
    expect(expectData(await svc.from("claim_evidence").select("id").eq("claim_id", claim), "evidence")).toHaveLength(0);
    expect(expectData(await svc.from("lead").select("status, disqualify_reason").eq("id", lead).single(), "lead")).toEqual({ status: "disqualified", disqualify_reason: "undone" });
    expect(expectData(await svc.from("research_answer").select("status").eq("id", ans).single(), "answer").status).toBe("undone");
    const state = expectData(await approver.from("auto_accept_batch").select("review_state, undo_reason").eq("id", batch).single(), "batch");
    expect(state).toEqual({ review_state: "undone", undo_reason: "wrong agency" });

    // Never proposed again, and the decision is final.
    const again = await member.rpc("propose_answer", {
      p_account_id: a, p_question: "dock", p_field: "vendor", p_value: { vendor: "DJI" }, p_words: "The agency operates one DJI Dock 3.",
      p_source_item_id: page.item_id, p_quote_start: 0, p_quote_end: 10, p_origin: "manual",
    });
    expect(again.error).toBeNull();
    expect(again.data).toBeNull();
    expect((await approver.rpc("keep_accept_batch", { p_batch_id: batch })).error?.hint).toBe("already_reviewed");
  });

  it("a person's own write is never tagged, even with a batch id in the header", async () => {
    const a = await agency();
    const batch = await begin(a);
    // Same session as the member, with the bot's batch id in the header.
    const { data: s } = await member.auth.getSession();
    const db = createClient<Database>(url, key, { auth: noSession, global: { headers: { Authorization: `Bearer ${s.session?.access_token ?? ""}`, "x-accept-batch": batch } } });
    const claim = await newClaim(db, { p_claim_type: "dock_deployment", p_subject_account_id: a, p_value: { vendor: "DJI", model: "Dock 3", count: 1 } });
    expect(expectData(await svc.from("claim").select("accept_batch_id").eq("id", claim).single(), "claim").accept_batch_id).toBeNull();
    expect(await items(batch)).toHaveLength(0);
  });

  it("keep one item, keep all for an account; kept is final", async () => {
    const a = await agency();
    const p1 = await addItem(member, `sl51/k1/${token()}`, "primary");
    const p2 = await addItem(member, `sl51/k2/${token()}`, "primary");
    const p3 = await addItem(member, `sl51/k3/${token()}`, "primary");
    const [x1, x2, x3] = [await answer(member, a, p1.item_id), await answer(member, a, p2.item_id), await answer(member, a, p3.item_id)];

    const b1 = await begin(a);
    const c1 = await botFact(forBatch(b1), a, x1, p1.item_id);
    expect((await member.rpc("keep_accept_item", { p_batch_id: b1, p_kind: "fact", p_ref_id: c1 })).error).toBeNull();
    expect(expectData(await member.from("auto_accept_batch").select("review_state").eq("id", b1).single(), "b1").review_state).toBe("kept");
    expect((await member.rpc("undo_accept_item", { p_batch_id: b1, p_kind: "fact", p_ref_id: c1, p_reason: "late" })).error?.hint).toBe("already_reviewed");

    const b2 = await begin(a);
    await botFact(forBatch(b2), a, x2, p2.item_id);
    const b3 = await begin(a);
    await botFact(forBatch(b3), a, x3, p3.item_id);
    expect(expectData(await member.rpc("keep_all_for_account", { p_account_id: a }), "keep all")).toBe(2);
    const states = expectData(await member.from("auto_accept_batch").select("review_state").in("id", [b2, b3]), "states");
    expect(states.map((s) => s.review_state)).toEqual(["kept", "kept"]);
  });

  it("a person's later contact status change survives Undo", async () => {
    const a = await agency();
    const c = await contact(a);
    const batch = await begin(a);
    expect((await forBatch(batch).rpc("set_contact_status", { p_champion_id: c.championId, p_status: "decision_maker" })).error).toBeNull();
    expect((await member.rpc("set_contact_status", { p_champion_id: c.championId, p_status: "champion", p_reason: "met them" })).error).toBeNull();
    expect((await approver.rpc("undo_accept_batch", { p_batch_id: batch, p_reason: "test" })).error).toBeNull();
    const ch = expectData(await svc.from("champion").select("contact_status, contact_status_origin").eq("id", c.championId).single(), "champion");
    expect(ch).toEqual({ contact_status: "champion", contact_status_origin: "manual" });
  });

  it("two batches on the same fact each undo only their own rows", async () => {
    const a = await agency();
    const p1 = await addItem(member, `sl51/two1/${token()}`, "strong");
    const p2 = await addItem(member, `sl51/two2/${token()}`, "strong");
    const x1 = await answer(member, a, p1.item_id);
    const x2 = await answer(member, a, p2.item_id);
    const batchA = await begin(a);
    const claim = await botFact(forBatch(batchA), a, x1, p1.item_id);
    const batchB = await begin(a);
    const bb = forBatch(batchB);
    expectData(await bb.rpc("add_evidence", { p_claim_id: claim, p_source_item_id: p2.item_id, p_quote: "The agency operates one DJI Dock 3.", p_captured_via: "ai_extract" }), "B evidence");
    expect((await bb.rpc("decide_answer", { p_answer_id: x2, p_status: "accepted", p_claim_id: claim })).error).toBeNull();

    expect((await approver.rpc("undo_accept_batch", { p_batch_id: batchB, p_reason: "second page wrong" })).error).toBeNull();
    let ev = expectData(await svc.from("claim_evidence").select("source_item_id").eq("claim_id", claim), "evidence");
    expect(ev.map((e) => e.source_item_id)).toEqual([p1.item_id]);
    expect(expectData(await svc.from("claim").select("status").eq("id", claim).single(), "claim").status).not.toBe("archived");
    expect(expectData(await svc.from("research_answer").select("status").eq("id", x1).single(), "x1").status).toBe("accepted");

    expect((await approver.rpc("undo_accept_batch", { p_batch_id: batchA, p_reason: "first page wrong" })).error).toBeNull();
    ev = expectData(await svc.from("claim_evidence").select("source_item_id").eq("claim_id", claim), "evidence");
    expect(ev).toHaveLength(0);
    expect(expectData(await svc.from("claim").select("status").eq("id", claim).single(), "claim").status).toBe("archived");
  });

  it("Undo of a name link moves its suggestions back under the name", async () => {
    const a = await agency();
    const page = await addItem(member, `sl51/name/${token()}`, "strong");
    const mention = await addMention(page.item_id, `Politiezone ${token()}`);
    const parked = expectData(
      await loose(member).rpc("propose_answer", {
        p_account_id: null, p_mention_id: mention, p_question: "dock", p_field: "vendor", p_value: { vendor: "DJI" },
        p_words: "The agency operates one DJI Dock 3.", p_source_item_id: page.item_id, p_quote_start: 0, p_quote_end: 10, p_origin: "manual",
      }),
      "parked answer",
    ) as string;
    const batch = await begin(a);
    expect((await forBatch(batch).rpc("link_mention", { p_mention_id: mention, p_target_id: a, p_add_alias: false })).error).toBeNull();
    expect(expectData(await svc.from("research_answer").select("account_id, mention_id").eq("id", parked).single(), "moved")).toEqual({ account_id: a, mention_id: null });
    expect((await items(batch)).map((i) => i.kind)).toEqual(["name"]);

    expect((await approver.rpc("undo_accept_item", { p_batch_id: batch, p_kind: "name", p_ref_id: mention, p_reason: "different zone" })).error).toBeNull();
    const m = expectData(await svc.from("mention").select("resolution, resolved_account_id").eq("id", mention).single(), "mention");
    expect(m).toEqual({ resolution: "proposed", resolved_account_id: null });
    expect(expectData(await svc.from("research_answer").select("account_id, mention_id, status").eq("id", parked).single(), "back")).toEqual({ account_id: null, mention_id: mention, status: "proposed" });
    expect(expectData(await approver.from("auto_accept_batch").select("review_state").eq("id", batch).single(), "batch").review_state).toBe("undone");
  });
});
