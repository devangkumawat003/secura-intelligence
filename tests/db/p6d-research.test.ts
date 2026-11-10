import { afterAll, beforeAll, describe, expect, it } from "vitest";
import type { Json } from "@/shared/db/types";
import {
  addItem,
  anonClient,
  cleanupRun,
  expectData,
  newAccount,
  newClaim,
  runDbTests,
  serviceClient,
  signInAs,
  userIdOf,
  type Db,
} from "./helpers";

/**
 * P6d account-first research (S-local-13a/b): research_answer and
 * v_review_queue are not readable by anon but are by a member; propose_answer
 * is idempotent and never re-proposes a rejected answer; decide_answer needs a
 * reason to reject and a fact to accept, and decides once; v_review_queue
 * counts open, lead-deciding and flagged answers; set_research_status stamps
 * researched_at; every write is audited.
 */

const answerIds = new Set<string>();

describe.skipIf(!runDbTests)("P6d research answers", () => {
  let member: Db;
  let memberId: string;
  let account: string;
  let item: string;

  beforeAll(async () => {
    member = await signInAs("member");
    memberId = await userIdOf("member");
    account = await newAccount(member);
    item = (await addItem(member, "research/page-a", "primary")).item_id;
  }, 30_000);

  afterAll(async () => {
    if (!runDbTests) return;
    const svc = serviceClient();
    const ids = [...answerIds];
    if (ids.length > 0) {
      await svc.from("audit_log").delete().in("entity_id", ids);
      await svc.from("research_answer").delete().in("id", ids);
    }
    // Rows proposed in this run that the set above missed (e.g. a failed assertion).
    await svc.from("research_answer").delete().eq("account_id", account);
    await cleanupRun();
  }, 120_000);

  type Propose = { question?: string; field?: string; value?: Json; verdict?: string; acc?: string; words?: string };
  async function propose(p: Propose = {}): Promise<string | null> {
    const res = await member.rpc("propose_answer", {
      p_account_id: p.acc ?? account,
      p_question: p.question ?? "dock",
      p_field: p.field ?? "vendor",
      p_value: p.value ?? "DJI",
      p_words: p.words ?? "The unit runs 3 DJI Dock 2 at the river station.",
      p_source_item_id: item,
      p_quote_start: 0,
      p_quote_end: 40,
      p_origin: "import",
      p_verifier_verdict: p.verdict,
    });
    expect(res.error).toBeNull();
    const id = res.data as string | null;
    if (id) answerIds.add(id);
    return id;
  }

  const decide = (id: string, status: string, extra: { claim?: string; reason?: string; note?: string } = {}) =>
    member.rpc("decide_answer", {
      p_answer_id: id,
      p_status: status,
      p_claim_id: extra.claim,
      p_reason: extra.reason,
      p_reason_note: extra.note,
    });

  async function queueRow(acc: string) {
    const { data, error } = await member
      .from("v_review_queue")
      .select("open_answers, lead_answers, flagged_answers")
      .eq("account_id", acc)
      .maybeSingle();
    expect(error).toBeNull();
    return data;
  }

  it("anon cannot read research_answer or v_review_queue; a member can", async () => {
    const id = await propose({ field: "model", value: "Dock 2" });
    const anon = anonClient();
    const a1 = await anon.from("research_answer").select("id").limit(1);
    expect(a1.error !== null || (a1.data ?? []).length === 0).toBe(true);
    const a2 = await anon.from("v_review_queue").select("account_id").limit(1);
    expect(a2.error !== null || (a2.data ?? []).length === 0).toBe(true);
    const anonCall = await anon.rpc("propose_answer", {
      p_account_id: account,
      p_question: "dock",
      p_field: "site",
      p_value: "x",
      p_words: "x",
      p_source_item_id: item,
      p_quote_start: 0,
      p_quote_end: 1,
      p_origin: "manual",
    });
    expect(anonCall.error).not.toBeNull();

    const mine = expectData(await member.from("research_answer").select("id").eq("id", id ?? ""), "member read");
    expect(mine).toHaveLength(1);
    expect(await queueRow(account)).not.toBeNull();
  });

  it("propose_answer twice returns one row; a rejected answer is never proposed again", async () => {
    const first = await propose({ field: "count", value: 3 });
    const again = await propose({ field: "count", value: 3 });
    expect(first).not.toBeNull();
    expect(again).toBe(first);
    const rows = expectData(
      await member.from("research_answer").select("id").eq("account_id", account).eq("field", "count"),
      "count rows",
    );
    expect(rows).toHaveLength(1);

    expect((await decide(first ?? "", "rejected", { reason: "overstated", note: "says about three" })).error).toBeNull();
    expect(await propose({ field: "count", value: 3 })).toBeNull();
  });

  it("decide_answer: reject needs a reason, accept needs a fact, and an answer is decided once", async () => {
    const id = (await propose({ field: "site", value: "river station" })) ?? "";
    const noReason = await decide(id, "rejected");
    expect(noReason.error).not.toBeNull();
    const noClaim = await decide(id, "accepted");
    expect(noClaim.error).not.toBeNull();
    const badReason = await decide(id, "rejected", { reason: "because" });
    expect(badReason.error).not.toBeNull();
    const badStatus = await decide(id, "maybe");
    expect(badStatus.error?.code).toBe("22023");

    const claim = await newClaim(member, { p_claim_type: "initiative", p_subject_account_id: account });
    expect((await decide(id, "accepted", { claim })).error).toBeNull();
    const row = expectData(
      await member.from("research_answer").select("status, claim_id, decided_by, decided_at").eq("id", id).single(),
      "decided row",
    );
    expect(row).toMatchObject({ status: "accepted", claim_id: claim, decided_by: memberId });
    expect(row.decided_at).not.toBeNull();

    const twice = await decide(id, "rejected", { reason: "duplicate" });
    expect(twice.error?.message).toContain("already decided");
  });

  it("v_review_queue counts open, lead-deciding and flagged answers", async () => {
    const acc = await newAccount(member);
    await propose({ acc, question: "dock", field: "vendor", value: "DJI" });
    await propose({ acc, question: "stage", field: "stage", value: "pilot", verdict: "wrong" });
    await propose({ acc, question: "money", field: "tender", value: "Docked drones RFP", verdict: "not_supported" });
    const decided = await propose({ acc, question: "people", field: "role", value: "drone lead", verdict: "ok" });
    expect(await queueRow(acc)).toEqual({ open_answers: 4, lead_answers: 2, flagged_answers: 2 });

    expect((await decide(decided ?? "", "rejected", { reason: "irrelevant" })).error).toBeNull();
    expect(await queueRow(acc)).toEqual({ open_answers: 3, lead_answers: 2, flagged_answers: 2 });
    await serviceClient().from("research_answer").delete().eq("account_id", acc);
  });

  it("set_research_status sets the status and stamps researched_at; bad values are refused", async () => {
    const acc = await newAccount(member);
    const before = expectData(await member.from("account").select("research_status, researched_at").eq("id", acc).single(), "account");
    expect(before).toEqual({ research_status: "not_researched", researched_at: null });

    expect((await member.rpc("set_research_status", { p_account_id: acc, p_status: "researching" })).error).toBeNull();
    expect((await member.rpc("set_research_status", { p_account_id: acc, p_status: "researched" })).error).toBeNull();
    const after = expectData(await member.from("account").select("research_status, researched_at").eq("id", acc).single(), "account");
    expect(after.research_status).toBe("researched");
    expect(after.researched_at).not.toBeNull();

    expect((await member.rpc("set_research_status", { p_account_id: acc, p_status: "done" })).error).not.toBeNull();
    const anon = await anonClient().rpc("set_research_status", { p_account_id: acc, p_status: "researched" });
    expect(anon.error).not.toBeNull();

    const audit = expectData(
      await serviceClient()
        .from("audit_log")
        .select("field, new_value, actor_user_id")
        .eq("entity_table", "account")
        .eq("entity_id", acc)
        .eq("field", "research_status"),
      "status audit",
    );
    expect(audit.map((a) => a.new_value)).toEqual(expect.arrayContaining(["researching", "researched"]));
    expect(audit.every((a) => a.actor_user_id === memberId)).toBe(true);
  });

  it("proposals and decisions write audit rows", async () => {
    const id = (await propose({ field: "vendor", value: "DJI Enterprise", words: "DJI Enterprise supplied the docks." })) ?? "";
    expect((await decide(id, "rejected", { reason: "wrong_entity" })).error).toBeNull();
    const audit = expectData(
      await serviceClient()
        .from("audit_log")
        .select("field, old_value, new_value, actor_source, source_item_id, reason")
        .eq("entity_table", "research_answer")
        .eq("entity_id", id)
        .order("at"),
      "answer audit",
    );
    expect(audit).toHaveLength(2);
    expect(audit[0]).toMatchObject({ field: null, actor_source: "ui", source_item_id: item });
    expect(audit[1]).toMatchObject({ field: "status", old_value: "proposed", new_value: "rejected", reason: "wrong_entity" });
  });
});
