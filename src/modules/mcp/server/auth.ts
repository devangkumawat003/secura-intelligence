import "server-only";
import { createAdminClient } from "@/shared/supabase/admin";
import { bearerKey } from "../rules/key";
import { takeCall } from "../rules/rate-limit";
import { hashKey } from "./keys";

/**
 * Who is calling the MCP server (S-local-111). The service role only resolves the presented key and reads the `mcp`
 * switch; it never reads data for the caller. A key works only while it is not revoked or expired and its owner is an
 * active flytbase.com user (checked in `resolve_mcp_api_key`).
 */
export type McpCaller = { keyId: string; userId: string; email: string; role: string };

const recentCalls = new Map<string, number[]>();

const json = (status: number, error: string, headers: Record<string, string> = {}) =>
  Response.json({ error }, { status, headers: { "cache-control": "no-store", ...headers } });

export async function authenticateMcpRequest(request: Request): Promise<McpCaller | Response> {
  const key = bearerKey(request.headers.get("authorization"));
  if (!key) return json(401, "Send your API key as: Authorization: Bearer smi_… (Settings › API keys).", { "www-authenticate": 'Bearer realm="secura-mcp"' });

  const admin = createAdminClient();
  const [{ data: rows, error }, { data: sw, error: swError }] = await Promise.all([
    admin.rpc("resolve_mcp_api_key", { p_key_hash: hashKey(key) }),
    admin.from("job_switch").select("enabled").eq("job", "mcp").maybeSingle(),
  ]);
  if (error || swError) {
    console.error("mcp: could not check the key", error?.message ?? swError?.message);
    return json(500, "Could not check the API key. Try again.");
  }
  const caller = rows?.[0];
  if (!caller) return json(401, "This API key is not valid: it was revoked, it expired, or its owner can no longer sign in.", { "www-authenticate": 'Bearer realm="secura-mcp", error="invalid_token"' });
  if (sw && !sw.enabled) return json(503, "The MCP server is switched off (Settings › Jobs).");

  const { allowed, kept } = takeCall(recentCalls.get(caller.key_id) ?? [], Date.now());
  recentCalls.set(caller.key_id, kept);
  if (!allowed) return json(429, "Too many calls with this key. Wait a minute.", { "retry-after": "60" });

  return { keyId: caller.key_id, userId: caller.user_id, email: caller.email, role: caller.role };
}

/** One row per tool call (mcp_request). A logging failure never fails the call. */
export async function logMcpCall(caller: McpCaller, call: { tool: string; input: string; ok: boolean; rows: number | null; ms: number }): Promise<void> {
  const { error } = await createAdminClient().rpc("log_mcp_request", {
    p_key_id: caller.keyId,
    p_user_id: caller.userId,
    p_tool: call.tool,
    p_input: call.input.slice(0, 500),
    p_ok: call.ok,
    // The SQL argument is nullable (no count for some tools); generated RPC types mark every argument required.
    p_rows: call.rows ?? (null as unknown as number),
    p_ms: Math.round(call.ms),
  });
  if (error) console.error("mcp: could not log the call", error.message);
}
