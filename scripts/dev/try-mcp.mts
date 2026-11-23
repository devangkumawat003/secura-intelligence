/**
 * Dev check for the MCP server (S-local-111) against a running app:
 *   MCP_BASE=http://localhost:3001 npx tsx --env-file=.env.local scripts/dev/try-mcp.mts
 * Signs in as the DB-test member, creates an API key (audited RPC), then over /api/mcp: no key → 401, initialize,
 * tools/list, count_accounts (BE, Verified DJI dock), list_accounts page 1, a CRM-free output check, revoke → 401.
 * The test key and its call log are removed at the end.
 */
import { createHash, randomBytes } from "node:crypto";
import { loose, serviceClient, signInAs, userIdOf } from "../../tests/db/helpers";

const base = (process.env.MCP_BASE ?? "http://localhost:3000").replace(/\/+$/, "");
const url = `${base}/api/mcp`;

let id = 0;
async function rpc(key: string | null, method: string, params: Record<string, unknown> = {}) {
  const res = await fetch(url, {
    method: "POST",
    headers: { "content-type": "application/json", accept: "application/json, text/event-stream", ...(key ? { authorization: `Bearer ${key}` } : {}) },
    body: JSON.stringify({ jsonrpc: "2.0", id: ++id, method, params }),
  });
  const text = await res.text();
  let body: unknown = text;
  try {
    body = JSON.parse(text);
  } catch {
    /* not JSON */
  }
  return { status: res.status, body: body as { result?: Record<string, unknown>; error?: unknown } };
}

const check = (ok: boolean, label: string, extra = "") => {
  console.log(`${ok ? "PASS" : "FAIL"}  ${label}${extra ? `  ${extra}` : ""}`);
  if (!ok) process.exitCode = 1;
};

const member = await signInAs("member");
const memberId = await userIdOf("member");
const key = `smi_${randomBytes(32).toString("base64url")}`;
const { data: keyId, error } = await member.rpc("create_mcp_api_key", {
  p_name: "ZZ try-mcp",
  p_key_prefix: key.slice(0, 12),
  p_key_hash: createHash("sha256").update(key).digest("hex"),
});
if (error || !keyId) throw new Error(`could not create a key: ${error?.message}`);

try {
  check((await rpc(null, "tools/list")).status === 401, "no key → 401");
  check((await rpc(`smi_${"x".repeat(43)}`, "tools/list")).status === 401, "unknown key → 401");

  const init = await rpc(key, "initialize", { protocolVersion: "2025-06-18", capabilities: {}, clientInfo: { name: "try-mcp", version: "1" } });
  check(init.status === 200 && !!init.body.result, "initialize", JSON.stringify((init.body.result as { serverInfo?: unknown })?.serverInfo ?? init.body));

  const list = await rpc(key, "tools/list");
  const tools = ((list.body.result?.tools as Array<{ name: string }>) ?? []).map((t) => t.name);
  check(list.status === 200 && tools.length >= 20, "tools/list", `${tools.length} tools`);
  check(!tools.some((t) => /^radar_|^approve_|^save_skill$|^read_page$/.test(t)), "no radar, write or AI-job tools");

  const call = async (name: string, args: Record<string, unknown>) => {
    const r = await rpc(key, "tools/call", { name, arguments: args });
    const content = (r.body.result?.content as Array<{ text: string }>) ?? [];
    const out = content[0]?.text ? (JSON.parse(content[0].text) as { ok: boolean; summary: string; data?: unknown }) : null;
    return { status: r.status, isError: r.body.result?.isError === true, out, raw: r.body };
  };

  const count = await call("count_accounts", { country: "BE", hasDock: "verified_dji" });
  check(count.status === 200 && count.out?.ok === true, "count_accounts BE verified_dji", count.out?.summary ?? JSON.stringify(count.raw).slice(0, 300));

  const page = await call("list_accounts", { country: "BE", pageSize: 5 });
  const rows = ((page.out?.data as { rows?: Array<{ href?: string }> })?.rows ?? []);
  check(page.status === 200 && page.out?.ok === true && rows.length > 0, "list_accounts BE page 1", page.out?.summary ?? JSON.stringify(page.raw).slice(0, 300));
  check(rows.every((r) => !r.href || r.href.startsWith(base)), "links are full addresses");

  const acct = rows[0] as { id?: string } | undefined;
  if (acct?.id) {
    const one = await call("get_account", { accountId: acct.id });
    const text = JSON.stringify(one.out);
    check(one.out?.ok === true, "get_account", one.out?.summary ?? "");
    check(!/"(crm\w*|wayIn|way_in|pathIn|path_in|warm\w*|\w*[sS]uppress\w*)"\s*:/.test(text), "get_account has no CRM keys");
  }

  const { count: logged } = await serviceClient().from("mcp_request").select("id", { count: "exact", head: true }).eq("key_id", keyId).throwOnError();
  check((logged ?? 0) >= 3, "calls are logged", `${logged} rows`);

  await member.rpc("revoke_mcp_api_key", { p_id: keyId, p_reason: "try-mcp" }).throwOnError();
  check((await rpc(key, "tools/list")).status === 401, "revoked key → 401");
} finally {
  const svc = loose(serviceClient());
  await svc.from("mcp_request").delete().eq("key_id", keyId).throwOnError();
  await svc.from("audit_log").delete().eq("entity_id", keyId).throwOnError();
  await svc.from("mcp_api_key").delete().eq("id", keyId).throwOnError();
  console.log(`cleaned up the test key (owner ${memberId})`);
}
