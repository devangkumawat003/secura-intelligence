import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { addItem, anonClient, cleanupRun, expectData, loose, newAccount, runDbTests, serviceClient, signInAs, token, type Db } from "./helpers";

/**
 * S-local-59: set_answer_verdict stores the second reader's reason and run. A reason only with wrong / not_supported,
 * from the closed list; a new verdict replaces the old one whole (reason and run cleared); the old three-argument
 * call works as before; anon cannot call it.
 */
describe.skipIf(!runDbTests)("S-local-59 second reader reason", { timeout: 90_000 }, () => {
  let member: Db;
  const svc = serviceClient();
  let account = "";

  beforeAll(async () => {
    member = await signInAs("member");
    account = await newAccount(member);
  }, 30_000);

  afterAll(async () => {
    await cleanupRun();
  }, 120_000);

  /** A fresh suggestion on its own page (propose_answer returns the existing row for the same page and value). */
  async function proposal(): Promise<string> {
    const itemId = (await addItem(member, `s59/verifier/${token()}`, "strong")).item_id;
    return expectData(
      await member.rpc("propose_answer", {
        p_account_id: account,
        p_question: "dock",
        p_field: "vendor",
        p_value: { vendor: "DJI" },
        p_words: "The agency operates one DJI Dock 3.",
        p_source_item_id: itemId,
        p_quote_start: 0,
        p_quote_end: 10,
        p_origin: "manual",
      }),
      "propose_answer",
    ) as string;
  }
  async function row(id: string) {
    return expectData(await svc.from("research_answer").select("verifier_verdict, verifier_note, verifier_reason, verifier_run_id").eq("id", id).single(), "answer");
  }

  it("anon cannot call it", async () => {
    expect((await loose(anonClient()).rpc("set_answer_verdict", { p_answer_id: crypto.randomUUID(), p_verdict: "ok" })).error).not.toBeNull();
  });

  it("the old three-argument call works as before and leaves no reason", async () => {
    const id = await proposal();
    expect((await member.rpc("set_answer_verdict", { p_answer_id: id, p_verdict: "ok", p_note: "fine" })).error).toBeNull();
    expect(await row(id)).toMatchObject({ verifier_verdict: "ok", verifier_note: "fine", verifier_reason: null, verifier_run_id: null });
  });

  it("a reason is stored with wrong", async () => {
    const id = await proposal();
    expect((await member.rpc("set_answer_verdict", { p_answer_id: id, p_verdict: "wrong", p_note: "other forces", p_reason: "wrong_entity" })).error).toBeNull();
    expect(await row(id)).toMatchObject({ verifier_verdict: "wrong", verifier_reason: "wrong_entity" });
  });

  it.each([
    ["a reason with ok", "ok", "irrelevant"],
    ["a reason with missed", "missed", "not_in_text"],
    ["a reason outside the list", "wrong", "duplicate"],
  ])("refuses %s", async (_n, verdict, reason) => {
    const id = await proposal();
    const { error } = await member.rpc("set_answer_verdict", { p_answer_id: id, p_verdict: verdict, p_reason: reason });
    expect(error?.code).toBe("22023");
    expect((await row(id)).verifier_verdict).toBeNull();
  });

  it("a new verdict replaces the old one whole: the old reason and run are cleared", async () => {
    const id = await proposal();
    const runId = expectData(await svc.from("ai_run").select("id").limit(1).single(), "an ai_run").id;
    expect((await member.rpc("set_answer_verdict", { p_answer_id: id, p_verdict: "not_supported", p_reason: "not_in_text", p_run_id: runId })).error).toBeNull();
    expect(await row(id)).toMatchObject({ verifier_reason: "not_in_text", verifier_run_id: runId });
    expect((await member.rpc("set_answer_verdict", { p_answer_id: id, p_verdict: "ok" })).error).toBeNull();
    expect(await row(id)).toMatchObject({ verifier_verdict: "ok", verifier_reason: null, verifier_run_id: null });
  });
});
