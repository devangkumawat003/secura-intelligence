import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { anonClient, loose, runDbTests, serviceClient, signInAs, type Db } from "./helpers";

/**
 * S-local-17 (Researcher chat): a person reads and writes only their own
 * conversations; approvers and admins read all; anon reads nothing; the
 * messages upsert by id (the SDK extends its last message); the chat step
 * exists for ai_run.
 */
describe.skipIf(!runDbTests)("S-local-17 Researcher conversations", { timeout: 60_000 }, () => {
  let member: Db;
  let approver: Db;
  const threads: string[] = [];

  beforeAll(async () => {
    [member, approver] = await Promise.all([signInAs("member"), signInAs("approver")]);
  }, 30_000);
  afterAll(async () => {
    const svc = loose(serviceClient());
    if (threads.length) {
      await svc.from("chat_message").delete().in("thread_id", threads);
      await svc.from("audit_log").delete().in("entity_id", threads);
      await svc.from("chat_thread").delete().in("id", threads);
    }
  }, 60_000);

  const save = (db: Db, id: string, messages: unknown[]) =>
    db.rpc("chat_save", { p_thread_id: id, p_title: "Test conversation", p_context: { route: "/inbox" }, p_messages: messages as never, p_cost_usd: 0.01, p_tool_calls: 1 });

  it("a member saves a thread; the last message is extended in place; counters add up", async () => {
    const id = randomUUID();
    threads.push(id);
    expect((await save(member, id, [{ id: "u1", role: "user", parts: [{ type: "text", text: "hi" }] }, { id: "a1", role: "assistant", parts: [] }])).error).toBeNull();
    expect((await save(member, id, [{ id: "u1", role: "user", parts: [{ type: "text", text: "hi" }] }, { id: "a1", role: "assistant", parts: [{ type: "text", text: "hello" }] }])).error).toBeNull();
    const msgs = (await member.from("chat_message").select("id, parts").eq("thread_id", id).order("position")).data ?? [];
    expect(msgs.map((m) => m.id)).toEqual(["u1", "a1"]);
    expect((msgs[1]?.parts as { text?: string }[])[0]?.text).toBe("hello");
    const t = (await member.from("chat_thread").select("turns, tool_calls").eq("id", id).single()).data;
    expect([t?.turns, t?.tool_calls]).toEqual([2, 2]);
  });

  it("nobody else writes to it; an approver reads it; anon reads nothing", async () => {
    const id = randomUUID();
    threads.push(id);
    expect((await save(member, id, [{ id: "u1", role: "user", parts: [] }])).error).toBeNull();
    expect((await save(approver, id, [{ id: "x", role: "user", parts: [] }])).error?.message).toMatch(/only the person who started/);
    expect(((await approver.from("chat_thread").select("id").eq("id", id)).data ?? []).length).toBe(1);
    const anon = await loose(anonClient()).from("chat_thread").select("id").limit(1);
    expect(anon.error !== null || (anon.data ?? []).length === 0).toBe(true);
  });

  it("a member does not read an approver's thread", async () => {
    const id = randomUUID();
    threads.push(id);
    expect((await save(approver, id, [{ id: "u1", role: "user", parts: [] }])).error).toBeNull();
    expect(((await member.from("chat_thread").select("id").eq("id", id)).data ?? []).length).toBe(0);
    expect(((await member.from("chat_message").select("id").eq("thread_id", id)).data ?? []).length).toBe(0);
  });

  it("refuses a message without an id and direct inserts", async () => {
    const id = randomUUID();
    threads.push(id);
    expect((await save(member, id, [{ id: "", role: "user", parts: [] }])).error).not.toBeNull();
    const direct = await loose(member).from("chat_thread").insert({ id: randomUUID(), title: "x" });
    expect(direct.error).not.toBeNull();
  });
});
