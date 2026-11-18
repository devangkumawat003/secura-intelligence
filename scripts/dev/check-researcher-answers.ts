/**
 * Dev only: does the Researcher give the same numbers as the app's screens? Asks counting questions on the running
 * dev server (as the DB-test approver, like try-researcher.ts), then computes each expected number with the app's
 * own query (Markets `getCountryMarket`, Contacts `listContacts`), signed in as the same person, and prints
 * PASS / FAIL per question.
 *
 *   SMOKE_BASE=http://localhost:3000 npx tsx --env-file=.env.local --import ./scripts/seed/real/register.mjs scripts/dev/check-researcher-answers.ts
 *
 * Needs the dev server and the AI (e.g. `npm run ai:proxy`). The register hook lets the app's server queries run here
 * with this script's signed-in client (scripts/seed/real/shim).
 */
import { createHash, randomUUID } from "node:crypto";
import { createClient } from "@supabase/supabase-js";

const BASE = process.env.SMOKE_BASE ?? "http://localhost:3001";
const role = process.env.TRY_ROLE ?? "approver";

type Check = { ask: string; expected: () => Promise<number> };

async function signIn() {
  const password = `${createHash("sha256").update(`secura-p3-db-tests:${role}`).digest("hex").slice(0, 24)}Aa1!`;
  const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, { auth: { persistSession: false } });
  const { data, error } = await db.auth.signInWithPassword({ email: `p3-test-${role}@flytbase.com`, password });
  if (error || !data.session) throw error ?? new Error("no session");
  const ref = new URL(process.env.NEXT_PUBLIC_SUPABASE_URL!).hostname.split(".")[0];
  const value = "base64-" + Buffer.from(JSON.stringify(data.session)).toString("base64url");
  const name = `sb-${ref}-auth-token`;
  const chunks = value.match(/.{1,3180}/g) ?? [];
  const cookie = chunks.length === 1 ? `${name}=${chunks[0]}` : chunks.map((c, i) => `${name}.${i}=${c}`).join("; ");
  return { db, cookie };
}

/** One Researcher turn: the answer text and the tools it called. */
async function ask(cookie: string, text: string): Promise<{ answer: string; tools: string[]; status: number }> {
  const res = await fetch(`${BASE}/api/researcher`, {
    method: "POST",
    headers: { cookie, "content-type": "application/json" },
    body: JSON.stringify({ id: randomUUID(), route: "/dashboard", messages: [{ id: randomUUID(), role: "user", parts: [{ type: "text", text }] }] }),
  });
  if (!res.ok || !res.body) return { answer: await res.text(), tools: [], status: res.status };
  const decoder = new TextDecoder();
  let buf = "";
  let answer = "";
  const tools: string[] = [];
  for await (const chunk of res.body as unknown as AsyncIterable<Uint8Array>) {
    buf += decoder.decode(chunk, { stream: true });
    let cut: number;
    while ((cut = buf.indexOf("\n\n")) >= 0) {
      const data = buf.slice(0, cut).replace(/^data: /, "");
      buf = buf.slice(cut + 2);
      if (data === "[DONE]") continue;
      const ev = JSON.parse(data) as { type: string; delta?: string; toolName?: string };
      if (ev.type === "text-delta") answer += ev.delta ?? "";
      else if (ev.type === "tool-input-available" && ev.toolName) tools.push(ev.toolName);
    }
  }
  return { answer, tools, status: res.status };
}

/** The numbers an answer states (digits; "no …" / "none" / "zero" as 0), without link targets, dates, years and tiers. */
function numbersIn(answer: string): number[] {
  const text = answer
    .replace(/\]\([^)]*\)/g, "]")
    .replace(/\b\d{4}-\d{2}-\d{2}\b/g, " ")
    .replace(/\b(19|20)\d{2}\b/g, " ")
    .replace(/\bTier\s+\d\b/gi, " ");
  const out: number[] = [];
  for (const m of text.matchAll(/\b\d{1,3}(?:[,\u202f]\d{3})*\b|\b(?:zero|none|no (?:accounts?|contacts?))\b/gi)) {
    out.push(/^\d/.test(m[0]) ? Number(m[0].replace(/[,\u202f]/g, "")) : 0);
  }
  return out;
}

async function main() {
  const { db, cookie } = await signIn();
  // The app's server queries read this client (scripts/seed/real/shim/supabase-server.ts).
  (globalThis as { __SEED_CLIENT__?: unknown }).__SEED_CLIENT__ = db;
  const { getCountryMarket } = await import("@/modules/markets/server");
  const { listContacts } = await import("@/modules/champions/server");
  const market = async (code: string) => {
    const row = (await getCountryMarket()).find((r) => r.code === code);
    if (!row) throw new Error(`no Markets row for ${code}`);
    return row;
  };
  const contacts = async (country: string, status: "champion" | "decision_maker") =>
    (await listContacts({ scopeCountry: null, view: "all", country, accountId: "", status, q: "", offset: 0, limit: 1 })).total;

  const checks: Check[] = [
    { ask: "How many accounts in Belgium have a verified DJI dock?", expected: async () => (await market("BE")).djiVerified },
    { ask: "How many accounts in Norway have a known DJI dock, Verified or not?", expected: async () => { const r = await market("NO"); return r.djiVerified + r.djiNotVerified; } },
    { ask: "How many accounts do we hold in Belgium?", expected: async () => (await market("BE")).accounts },
    { ask: "How many contacts in Belgium have the status Decision maker?", expected: () => contacts("BE", "decision_maker") },
  ];

  let passed = 0;
  for (const c of checks) {
    const [expected, turn] = await Promise.all([c.expected(), ask(cookie, c.ask)]);
    const nums = numbersIn(turn.answer);
    const ok = turn.status === 200 && nums.includes(expected);
    if (ok) passed += 1;
    console.log(`${ok ? "PASS" : "FAIL"}  ${c.ask}`);
    console.log(`      app: ${expected} · answer numbers: [${nums.join(", ")}] · tools: ${turn.tools.join(" → ") || "none"}${turn.status === 200 ? "" : ` · HTTP ${turn.status}`}`);
    console.log(`      "${turn.answer.replace(/\s+/g, " ").trim().slice(0, 300)}"`);
  }
  console.log(`\n${passed}/${checks.length} answers match the app's numbers.`);
  process.exit(passed === checks.length ? 0 : 1);
}

main().catch((err: unknown) => {
  console.error(err instanceof Error ? err.message : err);
  process.exit(1);
});
