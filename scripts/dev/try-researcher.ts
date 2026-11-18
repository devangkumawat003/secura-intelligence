/**
 * Dev only: one Researcher turn against the running dev server, as the DB-test
 * approver (or member), printing the streamed UI parts in short form.
 *
 *   npx tsx --env-file=.env.local scripts/dev/try-researcher.ts "What is waiting in my inbox?"
 *   TRY_ROLE=member TRY_ROUTE=/inbox SMOKE_BASE=http://localhost:3001 npx tsx --env-file=.env.local scripts/dev/try-researcher.ts "…"
 */
import { createHash, randomUUID } from "node:crypto";
import { createClient } from "@supabase/supabase-js";

const BASE = process.env.SMOKE_BASE ?? "http://localhost:3001";
const role = process.env.TRY_ROLE ?? "approver";

async function main() {
  const text = process.argv.slice(2).join(" ") || "What is waiting in my inbox?";
  const password = `${createHash("sha256").update(`secura-p3-db-tests:${role}`).digest("hex").slice(0, 24)}Aa1!`;
  const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, { auth: { persistSession: false } });
  const { data, error } = await db.auth.signInWithPassword({ email: `p3-test-${role}@flytbase.com`, password });
  if (error || !data.session) throw error ?? new Error("no session");
  const ref = new URL(process.env.NEXT_PUBLIC_SUPABASE_URL!).hostname.split(".")[0];
  const value = "base64-" + Buffer.from(JSON.stringify(data.session)).toString("base64url");
  const name = `sb-${ref}-auth-token`;
  const chunks = value.match(/.{1,3180}/g) ?? [];
  const cookie = chunks.length === 1 ? `${name}=${chunks[0]}` : chunks.map((c, i) => `${name}.${i}=${c}`).join("; ");

  const res = await fetch(`${BASE}/api/researcher`, {
    method: "POST",
    headers: { cookie, "content-type": "application/json" },
    body: JSON.stringify({ id: randomUUID(), route: process.env.TRY_ROUTE ?? "/inbox", messages: [{ id: randomUUID(), role: "user", parts: [{ type: "text", text }] }] }),
  });
  console.log(`HTTP ${res.status}`);
  if (!res.ok || !res.body) {
    console.log(await res.text());
    return;
  }
  const decoder = new TextDecoder();
  let buf = "";
  let line = "";
  for await (const chunk of res.body as unknown as AsyncIterable<Uint8Array>) {
    buf += decoder.decode(chunk, { stream: true });
    let cut: number;
    while ((cut = buf.indexOf("\n\n")) >= 0) {
      const data = buf.slice(0, cut).replace(/^data: /, "");
      buf = buf.slice(cut + 2);
      if (data === "[DONE]") continue;
      const ev = JSON.parse(data) as { type: string; delta?: string; toolName?: string; input?: unknown; output?: { summary?: string }; errorText?: string; messageMetadata?: unknown; toolCallId?: string };
      if (ev.type === "text-delta") line += ev.delta ?? "";
      else {
        if (line) {
          process.stdout.write(`${line}\n`);
          line = "";
        }
        if (ev.type === "tool-input-available") console.log(`→ ${ev.toolName} ${JSON.stringify(ev.input).slice(0, 200)}`);
        else if (ev.type === "tool-output-available") console.log(`← ${(ev.output?.summary ?? "").split("\n")[0]?.slice(0, 200)}`);
        else if (ev.type === "error" || ev.type === "tool-output-error") console.log(`! ${ev.errorText}`);
        else if (ev.type === "tool-approval-request") console.log(`⏸ waiting for Approve (${ev.toolCallId})`);
        else if (ev.type === "finish") console.log(`finish ${JSON.stringify(ev.messageMetadata ?? {})}`);
      }
    }
  }
  if (line) console.log(line);
}

main().catch((err: unknown) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});
