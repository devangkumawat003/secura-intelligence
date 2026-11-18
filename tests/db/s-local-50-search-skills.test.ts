import { randomUUID } from "node:crypto";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { anonClient, loose, runDbTests, serviceClient, signInAs, type Db } from "./helpers";

/**
 * S-local-50 (owner decision 22): the search index is read by signed-in people only and written only by the
 * indexer (service role); hybrid search runs as the caller; skills are saved and switched through audited RPCs with
 * one live version per name; auto-approve for radar searches is set only by the person who started the conversation.
 */
describe.skipIf(!runDbTests)("S-local-50 search index, skills, auto-approve", { timeout: 60_000 }, () => {
  let member: Db;
  let approver: Db;
  const svc = () => loose(serviceClient());
  const entity = randomUUID();
  const skillName = `zz-test-skill-${Date.now()}`;
  const threads: string[] = [];

  beforeAll(async () => {
    [member, approver] = await Promise.all([signInAs("member"), signInAs("approver")]);
  }, 30_000);
  afterAll(async () => {
    await svc().from("search_chunk").delete().eq("entity_id", entity);
    const { data: skills } = await svc().from("agent_skill").select("id").eq("name", skillName);
    const ids = (skills ?? []).map((s: { id: string }) => s.id);
    if (ids.length) {
      await svc().from("audit_log").delete().in("entity_id", ids);
      await svc().from("agent_skill").delete().in("id", ids);
    }
    if (threads.length) {
      await svc().from("audit_log").delete().in("entity_id", threads);
      await svc().from("chat_message").delete().in("thread_id", threads);
      await svc().from("chat_thread").delete().in("id", threads);
    }
  }, 60_000);

  it("only the indexer writes chunks; people read them; anon reads nothing", async () => {
    const chunk = { text: "ZZ Politiezone Testdorp gebruikt een DJI Dock 2 voor drone als eerste hulpverlener", title: "ZZ test page", country: "BE", content_hash: "h1", status: "strong" };
    expect((await member.rpc("search_chunk_replace", { p_entity_kind: "page", p_entity_id: entity, p_chunks: [chunk] })).error).not.toBeNull();
    const ok = await serviceClient().rpc("search_chunk_replace", { p_entity_kind: "page", p_entity_id: entity, p_chunks: [chunk] });
    expect(ok.error).toBeNull();
    expect((await member.from("search_chunk").select("id").eq("entity_id", entity)).data).toHaveLength(1);
    expect((await anonClient().from("search_chunk").select("id").eq("entity_id", entity)).data ?? []).toHaveLength(0);
  });

  it("a vector sent as text is stored (the 12 Nov fix), and full-text search finds the chunk as the caller", async () => {
    const vec = `[${Array.from({ length: 1024 }, (_, i) => (i === 0 ? 1 : 0)).join(",")}]`;
    await serviceClient().rpc("search_chunk_replace", { p_entity_kind: "page", p_entity_id: entity, p_chunks: [{ text: "ZZ Testdorp dronebox politie", title: "ZZ", content_hash: "h2", embedding: vec, embed_model: "test" }] });
    const row = (await svc().from("search_chunk").select("embedding, embed_model").eq("entity_id", entity).single()).data as { embedding: string | null; embed_model: string | null };
    expect(row.embedding).not.toBeNull();
    expect(row.embed_model).toBe("test");
    const hits = await approver.rpc("search_chunks", { p_query: "Testdorp dronebox", p_k: 5 });
    expect(hits.error).toBeNull();
    expect((hits.data ?? []).some((h: { entity_id: string }) => h.entity_id === entity)).toBe(true);
    expect((await anonClient().rpc("search_chunks", { p_query: "Testdorp" })).error).not.toBeNull();
  });

  it("skills: saved and switched through audited RPCs; one live version per name", async () => {
    const save = (db: Db, live: boolean) => db.rpc("save_agent_skill", { p_name: skillName, p_description: "A test skill for the database tests.", p_body_md: "Search the database first, then answer.", p_origin: "created", p_live: live });
    expect((await save(member, true)).error).toBeNull();
    expect((await save(member, true)).error).toBeNull();
    const rows = ((await member.from("agent_skill").select("id, version, status").eq("name", skillName).order("version")).data ?? []) as { id: string; version: number; status: string }[];
    expect(rows.map((r) => r.status)).toEqual(["retired", "live"]);
    const first = rows[0];
    if (!first) throw new Error("no skill rows");
    expect((await member.rpc("set_agent_skill_status", { p_id: first.id, p_status: "live" })).error).toBeNull();
    const after = ((await member.from("agent_skill").select("version, status").eq("name", skillName).order("version")).data ?? []) as { status: string }[];
    expect(after.map((r) => r.status)).toEqual(["live", "retired"]);
    const audit = (await svc().from("audit_log").select("id").in("entity_id", rows.map((r) => r.id))).data ?? [];
    expect(audit.length).toBeGreaterThanOrEqual(3);
    expect((await anonClient().from("agent_skill").select("id").eq("name", skillName)).data ?? []).toHaveLength(0);
  });

  it("auto-approve radar searches: only the conversation's owner sets it, and it is audited", async () => {
    const id = randomUUID();
    threads.push(id);
    expect((await member.rpc("chat_save", { p_thread_id: id, p_title: "ZZ test", p_context: {}, p_messages: [{ id: "u1", role: "user", parts: [] }] as never })).error).toBeNull();
    expect((await approver.rpc("set_thread_auto_approve", { p_thread_id: id, p_on: true })).error).not.toBeNull();
    expect((await member.rpc("set_thread_auto_approve", { p_thread_id: id, p_on: true })).error).toBeNull();
    expect(((await member.from("chat_thread").select("auto_approve_radar").eq("id", id).single()).data as { auto_approve_radar: boolean }).auto_approve_radar).toBe(true);
    expect(((await svc().from("audit_log").select("id").eq("entity_id", id).eq("field", "auto_approve_radar")).data ?? []).length).toBe(1);
  });
});
