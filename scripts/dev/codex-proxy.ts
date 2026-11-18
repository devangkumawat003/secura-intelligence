/**
 * Local dev only: an OpenAI-compatible `/v1/chat/completions` endpoint on
 * your own laptop, backed by your ChatGPT sign-in (the Codex CLI login in
 * ~/.codex/auth.json). Owner decision 30 Oct 2026: for prompt iteration on a
 * developer's machine only; OpenAI's Sign in with ChatGPT terms allow plan
 * usage only for personal, locally hosted use. Production uses a real API key
 * and the app refuses a local or chatgpt.com AI_BASE_URL there.
 *
 * Usage:
 *   npm run ai:proxy          — listens on the port in AI_BASE_URL (.env.local), else 8787
 *   CODEX_PROXY_PORT=8793 npx tsx scripts/dev/codex-proxy.ts   — an explicit port
 *   AI_BASE_URL=http://127.0.0.1:8793/v1 AI_MODEL_READER=<model> …
 * Translates chat completions into the Codex Responses API: every turn keeps
 * its role, `tools` / `tool_choice` become function tools, assistant tool
 * calls and `role: tool` results become function_call / function_call_output
 * items, response_format json_schema becomes text.format, user `image_url` parts become `input_image`. `stream: true`
 * streams `chat.completion.chunk` deltas (text and tool calls) as they arrive;
 * otherwise one completion with usage. Refreshes the token when it expires.
 * Nothing is stored.
 */
import fs from "node:fs";
import http from "node:http";
import os from "node:os";
import path from "node:path";

const AUTH_FILE = path.join(os.homedir(), ".codex", "auth.json");
const BACKEND = "https://chatgpt.com/backend-api/codex/responses";
const TOKEN_URL = "https://auth.openai.com/oauth/token";
const CLIENT_ID = "app_EMoamEEZ73f0CkXaXp7hrann";
/** The port: CODEX_PROXY_PORT, else the one in AI_BASE_URL when it points at this machine, else 8787. */
function portFromEnv(): number {
  if (process.env.CODEX_PROXY_PORT) return Number(process.env.CODEX_PROXY_PORT);
  try {
    const u = new URL(process.env.AI_BASE_URL ?? "");
    if ((u.hostname === "127.0.0.1" || u.hostname === "localhost") && u.port) return Number(u.port);
  } catch {
    // no AI_BASE_URL: the default
  }
  return 8787;
}
const PORT = portFromEnv();

type Auth = { tokens: { access_token: string; refresh_token: string; account_id: string; id_token?: string }; last_refresh?: string };

function readAuth(): Auth {
  return JSON.parse(fs.readFileSync(AUTH_FILE, "utf8")) as Auth;
}

function expiresSoon(jwt: string): boolean {
  try {
    const payload = JSON.parse(Buffer.from(jwt.split(".")[1] ?? "", "base64url").toString("utf8")) as { exp?: number };
    return !payload.exp || payload.exp * 1000 < Date.now() + 5 * 60_000;
  } catch {
    return true;
  }
}

async function refresh(auth: Auth): Promise<Auth> {
  const res = await fetch(TOKEN_URL, {
    method: "POST",
    headers: { "content-type": "application/json" },
    body: JSON.stringify({ grant_type: "refresh_token", refresh_token: auth.tokens.refresh_token, client_id: CLIENT_ID }),
  });
  if (!res.ok) throw new Error(`token refresh failed: HTTP ${res.status}`);
  const t = (await res.json()) as { access_token: string; refresh_token?: string; id_token?: string };
  const next: Auth = {
    ...auth,
    tokens: { ...auth.tokens, access_token: t.access_token, refresh_token: t.refresh_token ?? auth.tokens.refresh_token, id_token: t.id_token ?? auth.tokens.id_token },
    last_refresh: new Date().toISOString(),
  };
  fs.writeFileSync(AUTH_FILE, JSON.stringify(next, null, 2));
  return next;
}

async function token(): Promise<Auth> {
  let auth = readAuth();
  if (expiresSoon(auth.tokens.access_token)) auth = await refresh(auth);
  return auth;
}

type ContentPart = { type: string; text?: string; image_url?: string | { url: string; detail?: string } };
type ToolCall = { id: string; type?: string; function: { name: string; arguments: string } };
type ChatMessage = { role: string; content?: string | ContentPart[] | null; tool_calls?: ToolCall[]; tool_call_id?: string };
type ChatTool = { type: string; function: { name: string; description?: string; parameters?: Record<string, unknown>; strict?: boolean } };
type ChatRequest = {
  model: string;
  messages: ChatMessage[];
  response_format?: { type: string; json_schema?: { name: string; schema: Record<string, unknown>; strict?: boolean } };
  max_tokens?: number;
  stream?: boolean;
  stream_options?: { include_usage?: boolean };
  tools?: ChatTool[];
  tool_choice?: string | { type: string; function?: { name: string } };
  parallel_tool_calls?: boolean;
};

const textOf = (c: ChatMessage["content"]): string =>
  typeof c === "string" ? c : Array.isArray(c) ? c.map((p) => p.text ?? "").join("") : "";

/** Chat messages → Responses input items: each turn keeps its role; tool calls and their results become function items. */
function toInput(messages: ChatMessage[]): unknown[] {
  const items: unknown[] = [];
  for (const m of messages) {
    if (m.role === "system" || m.role === "developer") continue;
    if (m.role === "tool") {
      items.push({ type: "function_call_output", call_id: m.tool_call_id ?? "", output: textOf(m.content) });
      continue;
    }
    if (m.role === "assistant") {
      const text = textOf(m.content);
      if (text) items.push({ role: "assistant", content: [{ type: "output_text", text }] });
      for (const tc of m.tool_calls ?? []) items.push({ type: "function_call", call_id: tc.id, name: tc.function.name, arguments: tc.function.arguments || "{}" });
      continue;
    }
    items.push({ role: "user", content: userContent(m.content) });
  }
  return items;
}

/**
 * A user turn's content parts: text → input_text, chat `image_url` parts (data or https URLs) → Responses
 * `input_image` (the vision step, S-local-53). Before, every part was flattened to its text and images were lost.
 */
function userContent(c: ChatMessage["content"]): unknown[] {
  if (!Array.isArray(c)) return [{ type: "input_text", text: textOf(c) }];
  const parts: unknown[] = [];
  for (const p of c) {
    if (p.type === "image_url" && p.image_url) {
      const url = typeof p.image_url === "string" ? p.image_url : p.image_url.url;
      const detail = typeof p.image_url === "string" ? "auto" : (p.image_url.detail ?? "auto");
      parts.push({ type: "input_image", image_url: url, detail });
    } else if (p.text) parts.push({ type: "input_text", text: p.text });
  }
  return parts.length ? parts : [{ type: "input_text", text: "" }];
}

function toolChoice(c: ChatRequest["tool_choice"]): unknown {
  if (c === undefined) return undefined;
  if (typeof c === "string") return c;
  return c.function?.name ? { type: "function", name: c.function.name } : "auto";
}

async function backend(req: ChatRequest): Promise<Response> {
  const auth = await token();
  const system = req.messages.filter((m) => m.role === "system" || m.role === "developer").map((m) => textOf(m.content)).join("\n\n");
  const format =
    req.response_format?.type === "json_schema" && req.response_format.json_schema
      ? { type: "json_schema", name: req.response_format.json_schema.name, schema: req.response_format.json_schema.schema, strict: req.response_format.json_schema.strict ?? true }
      : req.response_format?.type === "json_object"
        ? { type: "json_object" }
        : undefined;
  const tools = (req.tools ?? [])
    .filter((t) => t.type === "function")
    .map((t) => ({ type: "function", name: t.function.name, description: t.function.description ?? "", parameters: t.function.parameters ?? { type: "object", properties: {} }, strict: t.function.strict ?? false }));
  const body = {
    model: req.model,
    instructions: system || "You are a careful assistant.",
    input: toInput(req.messages),
    store: false,
    stream: true,
    ...(format ? { text: { format } } : {}),
    ...(tools.length ? { tools, tool_choice: toolChoice(req.tool_choice) ?? "auto", parallel_tool_calls: req.parallel_tool_calls ?? true } : {}),
  };
  const res = await fetch(BACKEND, {
    method: "POST",
    headers: {
      authorization: `Bearer ${auth.tokens.access_token}`,
      "chatgpt-account-id": auth.tokens.account_id,
      "OpenAI-Beta": "responses=experimental",
      originator: "codex_cli_rs",
      "content-type": "application/json",
      accept: "text/event-stream",
      "user-agent": "codex_cli_rs/0.50.0",
    },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(300_000),
  });
  if (!res.ok) throw Object.assign(new Error(await res.text()), { status: res.status });
  return res;
}

type BackendEvent = {
  type?: string;
  delta?: string;
  item_id?: string;
  output_index?: number;
  item?: { id?: string; type?: string; call_id?: string; name?: string; arguments?: string };
  response?: { model?: string; usage?: { input_tokens?: number; output_tokens?: number } };
  error?: { message?: string };
};

/** The Codex SSE stream as parsed events, read as it arrives. */
async function* events(res: Response): AsyncGenerator<BackendEvent> {
  if (!res.body) return;
  const decoder = new TextDecoder();
  let buf = "";
  for await (const chunk of res.body as unknown as AsyncIterable<Uint8Array>) {
    buf += decoder.decode(chunk, { stream: true });
    let cut: number;
    while ((cut = buf.indexOf("\n\n")) >= 0) {
      const block = buf.slice(0, cut);
      buf = buf.slice(cut + 2);
      const data = block
        .split("\n")
        .filter((l) => l.startsWith("data:"))
        .map((l) => l.slice(5).trim())
        .join("");
      if (!data || data === "[DONE]") continue;
      yield JSON.parse(data) as BackendEvent;
    }
  }
}

/** Turns backend events into OpenAI chat deltas: text, tool calls (name, then argument pieces), the finish and usage. */
class Translator {
  private calls = new Map<string, number>();
  usage = { prompt_tokens: 0, completion_tokens: 0, total_tokens: 0 };
  model: string;
  text = "";
  toolCalls: ToolCall[] = [];
  failed: string | null = null;
  done = false;
  constructor(model: string) {
    this.model = model;
  }
  /** One event → zero or one delta. */
  delta(ev: BackendEvent): Record<string, unknown> | null {
    switch (ev.type) {
      case "response.output_text.delta":
        this.text += ev.delta ?? "";
        return { content: ev.delta ?? "" };
      case "response.output_item.added": {
        if (ev.item?.type !== "function_call") return null;
        const index = this.toolCalls.length;
        const id = ev.item.call_id ?? `call_${index}`;
        this.calls.set(ev.item.id ?? id, index);
        this.toolCalls.push({ id, type: "function", function: { name: ev.item.name ?? "", arguments: "" } });
        return { tool_calls: [{ index, id, type: "function", function: { name: ev.item.name ?? "", arguments: "" } }] };
      }
      case "response.function_call_arguments.delta": {
        const index = this.calls.get(ev.item_id ?? "");
        const call = index === undefined ? undefined : this.toolCalls[index];
        if (index === undefined || !call) return null;
        call.function.arguments += ev.delta ?? "";
        return { tool_calls: [{ index, function: { arguments: ev.delta ?? "" } }] };
      }
      case "response.output_item.done": {
        // Some backends send the whole arguments only here.
        if (ev.item?.type !== "function_call") return null;
        const index = this.calls.get(ev.item.id ?? ev.item.call_id ?? "");
        const call = index === undefined ? undefined : this.toolCalls[index];
        if (index === undefined || !call || call.function.arguments || !ev.item.arguments) return null;
        call.function.arguments = ev.item.arguments;
        return { tool_calls: [{ index, function: { arguments: ev.item.arguments } }] };
      }
      case "response.completed": {
        const u = ev.response?.usage;
        this.usage = { prompt_tokens: u?.input_tokens ?? 0, completion_tokens: u?.output_tokens ?? 0, total_tokens: (u?.input_tokens ?? 0) + (u?.output_tokens ?? 0) };
        this.model = ev.response?.model ?? this.model;
        this.done = true;
        return null;
      }
      case "response.failed":
      case "error":
        this.failed = ev.error?.message ?? ev.type;
        return null;
      default:
        return null;
    }
  }
  get finish(): string {
    return this.toolCalls.length > 0 ? "tool_calls" : "stop";
  }
}

async function complete(req: ChatRequest) {
  const res = await backend(req);
  const t = new Translator(req.model);
  for await (const ev of events(res)) t.delta(ev);
  if (!t.done) throw Object.assign(new Error(t.failed ?? "no response.completed event"), { status: 502 });
  return {
    id: `chatcmpl-${Date.now()}`,
    object: "chat.completion",
    created: Math.floor(Date.now() / 1000),
    model: t.model,
    choices: [{ index: 0, message: { role: "assistant", content: t.text || null, ...(t.toolCalls.length ? { tool_calls: t.toolCalls } : {}) }, finish_reason: t.finish }],
    usage: t.usage,
  };
}

/** Streams OpenAI `chat.completion.chunk` lines as the backend produces them, then `[DONE]`. */
async function stream(req: ChatRequest, out: http.ServerResponse) {
  const res = await backend(req);
  const id = `chatcmpl-${Date.now()}`;
  const created = Math.floor(Date.now() / 1000);
  const t = new Translator(req.model);
  const send = (choices: unknown[], extra: Record<string, unknown> = {}) =>
    out.write(`data: ${JSON.stringify({ id, object: "chat.completion.chunk", created, model: t.model, choices, ...extra })}\n\n`);
  out.writeHead(200, { "content-type": "text/event-stream", "cache-control": "no-cache", connection: "keep-alive" });
  send([{ index: 0, delta: { role: "assistant", content: "" }, finish_reason: null }]);
  for await (const ev of events(res)) {
    const d = t.delta(ev);
    if (d) send([{ index: 0, delta: d, finish_reason: null }]);
  }
  if (!t.done) {
    out.write(`data: ${JSON.stringify({ error: { message: t.failed ?? "no response.completed event" } })}\n\n`);
  } else {
    send([{ index: 0, delta: {}, finish_reason: t.finish }]);
    if (req.stream_options?.include_usage) send([], { usage: t.usage });
  }
  out.write("data: [DONE]\n\n");
  out.end();
}

const server = http.createServer(async (req, res) => {
  if (req.method === "GET" && req.url === "/v1/models") {
    res.writeHead(200, { "content-type": "application/json" });
    res.end(JSON.stringify({ object: "list", data: [] }));
    return;
  }
  if (req.method !== "POST" || !req.url?.endsWith("/chat/completions")) {
    res.writeHead(404);
    res.end();
    return;
  }
  let body = "";
  req.on("data", (c) => (body += c));
  req.on("end", async () => {
    try {
      const parsed = JSON.parse(body) as ChatRequest;
      if (parsed.stream) {
        await stream(parsed, res);
        return;
      }
      const out = await complete(parsed);
      res.writeHead(200, { "content-type": "application/json" });
      res.end(JSON.stringify(out));
    } catch (err) {
      const e = err as Error & { status?: number };
      console.error("codex-proxy:", e.message.slice(0, 300));
      if (res.headersSent) {
        res.end(`data: ${JSON.stringify({ error: { message: e.message } })}\n\ndata: [DONE]\n\n`);
        return;
      }
      res.writeHead(e.status ?? 500, { "content-type": "application/json" });
      res.end(JSON.stringify({ error: { message: e.message } }));
    }
  });
});

server.on("error", async (err: NodeJS.ErrnoException) => {
  if (err.code !== "EADDRINUSE") throw err;
  // Is it us already? Then there is nothing to do; otherwise say which port to use instead.
  const ours = await fetch(`http://127.0.0.1:${PORT}/v1/models`, { signal: AbortSignal.timeout(2000) })
    .then((r) => r.ok)
    .catch(() => false);
  if (ours) {
    console.log(`codex-proxy: already running at http://127.0.0.1:${PORT}/v1 — nothing to start. The app uses it through AI_BASE_URL.`);
    process.exit(0);
  }
  console.error(`codex-proxy: port ${PORT} is taken by another program. Start on a free port and point the app at it:\n  CODEX_PROXY_PORT=8793 npm run ai:proxy\n  AI_BASE_URL=http://127.0.0.1:8793/v1 in .env.local`);
  process.exit(1);
});
server.listen(PORT, "127.0.0.1", () => {
  console.log(`codex-proxy: OpenAI-compatible endpoint at http://127.0.0.1:${PORT}/v1 (ChatGPT sign-in from ${AUTH_FILE}). Local dev only.`);
});
