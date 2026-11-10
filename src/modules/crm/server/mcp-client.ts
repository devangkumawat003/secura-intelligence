import "server-only";
import { z } from "zod";

/**
 * A minimal MCP client (JSON-RPC 2.0 over HTTP, Streamable HTTP transport):
 * both CRMs we read (Argus, FlytForce) are Supabase edge functions that speak
 * it. Answers come as SSE `data:` lines (Argus) or plain JSON (FlytForce).
 * Read-only by construction: the sync only ever calls `tools/list` and the
 * listing tools; nothing here can write to a CRM.
 */

export class CrmHttpError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

const sleep = (ms: number) => new Promise((r) => setTimeout(r, ms));

/** 3 tries with backoff (job rule); never retries a 4xx other than 429. */
export async function withRetry<T>(fn: () => Promise<T>, tries = 3, baseMs = 500): Promise<T> {
  let last: unknown;
  for (let i = 0; i < tries; i++) {
    try {
      return await fn();
    } catch (err) {
      last = err;
      if (err instanceof CrmHttpError && err.status >= 400 && err.status < 500 && err.status !== 429) throw err;
      if (i < tries - 1) await sleep(baseMs * 2 ** i);
    }
  }
  throw last instanceof Error ? last : new Error(String(last));
}

const rpcResponse = z.object({
  jsonrpc: z.literal("2.0"),
  id: z.union([z.number(), z.string()]).nullable().optional(),
  result: z.unknown().optional(),
  error: z.object({ code: z.number(), message: z.string() }).optional(),
});

/** Picks the JSON-RPC answer out of an SSE body (`data:` lines) or a plain JSON body. */
export function parseMcpBody(text: string): unknown {
  const trimmed = text.trim();
  if (trimmed.startsWith("{") || trimmed.startsWith("[")) return JSON.parse(trimmed);
  for (const line of trimmed.split("\n")) {
    if (line.startsWith("data:")) {
      const payload = line.slice(5).trim();
      if (payload) return JSON.parse(payload);
    }
  }
  throw new Error("MCP: no JSON-RPC answer in the response");
}

const toolCallResult = z.object({
  content: z.array(z.object({ type: z.string(), text: z.string().optional() })).default([]),
  structuredContent: z.unknown().optional(),
  isError: z.boolean().optional(),
});

/** JSON inside a text block, even after a prose prefix ("2 companies\n[…]"). */
export function jsonInText(text: string): unknown {
  const t = text.trim();
  if (t.startsWith("{") || t.startsWith("[")) return JSON.parse(t);
  const a = t.indexOf("[");
  const o = t.indexOf("{");
  const start = a < 0 ? o : o < 0 ? a : Math.min(a, o);
  if (start < 0) return null;
  return JSON.parse(t.slice(start));
}

const ROW_KEYS = ["accounts", "companies", "contacts", "partners", "deals", "leads", "data", "items", "results", "records", "rows"];

/** The rows a tool returned: structuredContent, else the first text block's JSON. */
export function rowsOfToolResult(result: unknown): unknown[] {
  const r = toolCallResult.parse(result);
  if (r.isError) throw new Error(`CRM tool error: ${r.content.map((c) => c.text ?? "").join(" ").slice(0, 300)}`);
  const text = r.content.find((c) => c.type === "text")?.text;
  const body = r.structuredContent ?? (text ? jsonInText(text) : null);
  if (Array.isArray(body)) return body;
  if (body && typeof body === "object") {
    for (const key of ROW_KEYS) {
      const v = (body as Record<string, unknown>)[key];
      if (Array.isArray(v)) return v;
    }
  }
  return [];
}

export class McpClient {
  private nextId = 1;
  private sessionId: string | null = null;
  private initialised = false;

  constructor(
    private readonly url: string,
    private readonly key: string,
    private readonly name: string,
  ) {}

  private async rpc(method: string, params: Record<string, unknown>): Promise<unknown> {
    const id = this.nextId++;
    const res = await fetch(this.url, {
      method: "POST",
      headers: {
        "content-type": "application/json",
        accept: "application/json, text/event-stream",
        authorization: `Bearer ${this.key}`,
        ...(this.sessionId ? { "mcp-session-id": this.sessionId } : {}),
      },
      body: JSON.stringify({ jsonrpc: "2.0", id, method, params }),
      signal: AbortSignal.timeout(90_000),
      cache: "no-store",
    });
    if (!res.ok) throw new CrmHttpError(res.status, `${this.name} MCP ${method}: HTTP ${res.status}`);
    const session = res.headers.get("mcp-session-id");
    if (session) this.sessionId = session;
    const parsed = rpcResponse.parse(parseMcpBody(await res.text()));
    if (parsed.error) throw new Error(`${this.name} MCP ${method}: ${parsed.error.message}`);
    return parsed.result;
  }

  async initialise(): Promise<void> {
    if (this.initialised) return;
    await this.rpc("initialize", {
      protocolVersion: "2025-03-26",
      capabilities: {},
      clientInfo: { name: "secura-intelligence", version: "0.1" },
    });
    this.initialised = true;
  }

  async listTools(): Promise<string[]> {
    await this.initialise();
    const result = z.object({ tools: z.array(z.object({ name: z.string() })) }).parse(await this.rpc("tools/list", {}));
    return result.tools.map((t) => t.name);
  }

  async callTool(name: string, args: Record<string, unknown>): Promise<unknown[]> {
    await this.initialise();
    return rowsOfToolResult(await this.rpc("tools/call", { name, arguments: args }));
  }

  /** Every row of a paged listing tool (`limit` / `offset`), capped at maxPages. */
  async callAll(tool: string, args: Record<string, unknown>, pageSize: number, maxPages = 50): Promise<unknown[]> {
    const all: unknown[] = [];
    for (let page = 0; page < maxPages; page++) {
      const rows = await withRetry(() => this.callTool(tool, { ...args, limit: pageSize, offset: page * pageSize }));
      all.push(...rows);
      if (rows.length < pageSize) break;
    }
    return all;
  }
}
