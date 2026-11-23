import { createHash, randomBytes } from "node:crypto";
import { afterAll, beforeAll, describe, expect, it } from "vitest";
import { anonClient, loose, runDbTests, serviceClient, signInAs, userIdOf, type Db } from "./helpers";

/**
 * S-local-111 (owner, 23 Nov 2026): MCP API keys. A person creates and revokes their own keys through audited RPCs;
 * nobody reads a key's hash; anon reads nothing; only the service role resolves a key (not revoked, not expired, owner
 * active on the allowed domain) and logs calls. A key with no expiration resolves until it is revoked.
 */
const newKey = () => {
  const key = `smi_${randomBytes(32).toString("base64url")}`;
  return { key, prefix: key.slice(0, 12), hash: createHash("sha256").update(key).digest("hex") };
};

describe.skipIf(!runDbTests)("S-local-111 MCP API keys", { timeout: 60_000 }, () => {
  let member: Db;
  let approver: Db;
  let memberId: string;
  const svc = () => loose(serviceClient());
  const created: string[] = [];

  const create = async (db: Db, expiresAt: string | null) => {
    const k = newKey();
    const { data, error } = await db.rpc("create_mcp_api_key", {
      p_name: `ZZ test key ${Date.now()}`,
      p_key_prefix: k.prefix,
      p_key_hash: k.hash,
      ...(expiresAt ? { p_expires_at: expiresAt } : {}),
    });
    expect(error).toBeNull();
    created.push(data as string);
    return { ...k, id: data as string };
  };

  beforeAll(async () => {
    [member, approver] = await Promise.all([signInAs("member"), signInAs("approver")]);
    memberId = await userIdOf("member");
  }, 30_000);

  afterAll(async () => {
    if (!created.length) return;
    await svc().from("mcp_request").delete().in("key_id", created);
    await svc().from("audit_log").delete().in("entity_id", created);
    await svc().from("mcp_api_key").delete().in("id", created);
  }, 60_000);

  it("a key with no expiration resolves to its owner; its hash is never readable", async () => {
    const k = await create(member, null);
    const { data, error } = await serviceClient().rpc("resolve_mcp_api_key", { p_key_hash: k.hash });
    expect(error).toBeNull();
    expect(data?.[0]?.user_id).toBe(memberId);

    const own = await member.from("mcp_api_key").select("id, expires_at").eq("id", k.id);
    expect(own.data?.[0]?.expires_at).toBeNull();
    expect((await loose(member).from("mcp_api_key").select("key_hash").eq("id", k.id)).error).not.toBeNull();
  });

  it("people cannot resolve keys or log calls; anon reads nothing", async () => {
    const k = await create(member, new Date(Date.now() + 86_400_000).toISOString());
    expect((await member.rpc("resolve_mcp_api_key", { p_key_hash: k.hash })).error).not.toBeNull();
    expect((await member.rpc("log_mcp_request", { p_key_id: k.id, p_user_id: memberId, p_tool: "get_account", p_input: "{}", p_ok: true, p_rows: 1, p_ms: 5 })).error).not.toBeNull();
    const anon = await anonClient().from("mcp_api_key").select("id").limit(1);
    expect(anon.data ?? []).toHaveLength(0);
    const anonCalls = await anonClient().from("mcp_request").select("id").limit(1);
    expect(anonCalls.data ?? []).toHaveLength(0);
  });

  it("another member does not see the key and cannot revoke it; the owner can", async () => {
    const k = await create(member, null);
    expect((await approver.from("mcp_api_key").select("id").eq("id", k.id)).data ?? []).toHaveLength(0);
    expect((await approver.rpc("revoke_mcp_api_key", { p_id: k.id })).error).not.toBeNull();
    expect((await member.rpc("revoke_mcp_api_key", { p_id: k.id, p_reason: "test" })).error).toBeNull();
    const { data } = await serviceClient().rpc("resolve_mcp_api_key", { p_key_hash: k.hash });
    expect(data ?? []).toHaveLength(0);
  });

  it("an expired key resolves to nothing; an expiry over a year is refused", async () => {
    const k = await create(member, new Date(Date.now() + 86_400_000).toISOString());
    await svc().from("mcp_api_key").update({ expires_at: new Date(Date.now() - 1000).toISOString() }).eq("id", k.id);
    expect((await serviceClient().rpc("resolve_mcp_api_key", { p_key_hash: k.hash })).data ?? []).toHaveLength(0);
    const tooLong = newKey();
    const { error } = await member.rpc("create_mcp_api_key", { p_name: "ZZ too long", p_key_prefix: tooLong.prefix, p_key_hash: tooLong.hash, p_expires_at: new Date(Date.now() + 400 * 86_400_000).toISOString() });
    expect(error?.code).toBe("22023");
  });

  it("a deactivated owner's key stops resolving", async () => {
    const k = await create(member, null);
    await svc().from("app_user").update({ active: false }).eq("id", memberId);
    try {
      expect((await serviceClient().rpc("resolve_mcp_api_key", { p_key_hash: k.hash })).data ?? []).toHaveLength(0);
    } finally {
      await svc().from("app_user").update({ active: true }).eq("id", memberId);
    }
    expect((await serviceClient().rpc("resolve_mcp_api_key", { p_key_hash: k.hash })).data?.[0]?.user_id).toBe(memberId);
  });

  it("the service role logs a call and the owner reads it", async () => {
    const k = await create(member, null);
    const log = await serviceClient().rpc("log_mcp_request", { p_key_id: k.id, p_user_id: memberId, p_tool: "count_accounts", p_input: '{"country":"BE"}', p_ok: true, p_rows: 2, p_ms: 120 });
    expect(log.error).toBeNull();
    const { data } = await member.from("mcp_request").select("tool, rows").eq("key_id", k.id);
    expect(data).toEqual([{ tool: "count_accounts", rows: 2 }]);
  });
});
