/**
 * READ-ONLY: the Auto-accept job's name step (server/auto-accept.ts, nameAutoLink) replayed over EVERY pending account
 * name that carries parked AI suggestions, not just the 50 one run looks at. Signs in as the Auto-accept user only to
 * call the read RPCs top_account_matches / find_mention_block, exactly as the dry run does. Nothing is written.
 */
import fs from "node:fs";
import { createClient } from "/Users/flytbasemacbookm5-1/Git/secura-intelligence/node_modules/@supabase/supabase-js/dist/index.mjs";
import { loadEnv, serviceClient } from "/Users/flytbasemacbookm5-1/Git/secura-intelligence/scripts/seed/lib";

const out = process.argv[2] ?? "names-all.json";
const env = loadEnv();
const admin = serviceClient(env);
const { nameAutoLink } = await import("/Users/flytbasemacbookm5-1/Git/secura-intelligence/src/modules/extraction/rules/auto-accept.ts");

const bot = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL ?? "", process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "", { auth: { persistSession: false, autoRefreshToken: false } });
const s = await bot.auth.signInWithPassword({ email: "auto-accept@flytbase.com", password: process.env.AUTO_ACCEPT_PASSWORD ?? "" });
if (s.error) throw new Error(s.error.message);

// Parked suggestions, oldest first (the job's order), counted per name.
const order: string[] = [];
const parked = new Map<string, { n: number; questions: Record<string, number>; minCreated: string }>();
for (let f = 0; ; f += 1000) {
  const { data, error } = await admin.from("research_answer").select("mention_id, question, created_at").is("account_id", null).eq("status", "proposed").not("mention_id", "is", null).order("created_at").order("id").range(f, f + 999);
  if (error) throw new Error(error.message);
  for (const r of data ?? []) {
    const id = r.mention_id as string;
    let p = parked.get(id);
    if (!p) {
      p = { n: 0, questions: {}, minCreated: r.created_at };
      parked.set(id, p);
      order.push(id);
    }
    p.n += 1;
    p.questions[r.question] = (p.questions[r.question] ?? 0) + 1;
  }
  if ((data ?? []).length < 1000) break;
}
console.error(`names with parked suggestions: ${order.length}`);

type M = { id: string; raw_text: string; context: Record<string, unknown> | null; blocked_by_id: string | null; resolution: string };
const mentions = new Map<string, M>();
for (let i = 0; i < order.length; i += 200) {
  const { data, error } = await admin.from("mention").select("id, raw_text, context, blocked_by_id, resolution, entity_kind").in("id", order.slice(i, i + 200));
  if (error) throw new Error(error.message);
  for (const m of data ?? []) if (m.entity_kind === "account" && ["proposed", "review"].includes(m.resolution)) mentions.set(m.id, m as M);
}
const pending = order.filter((id) => mentions.has(id));
console.error(`pending (proposed/review) account names: ${pending.length}`);

const results: { mentionId: string; rank: number; rawText: string; country: string | null; parked: number; questions: Record<string, number>; decision: string; accountId: string | null; candidates: { accountId: string; score: number; country: string | null }[] }[] = [];
let next = 0;
async function work() {
  for (;;) {
    const i = next++;
    if (i >= pending.length) return;
    const m = mentions.get(pending[i] as string) as M;
    for (let attempt = 0; ; attempt++) {
      try { await one(m, i); break; } catch (e) {
        if (attempt >= 4) { results.push({ mentionId: m.id, rank: i, rawText: m.raw_text, country: null, parked: 0, questions: {}, decision: "error: " + String(e), accountId: null, candidates: [] }); break; }
        await new Promise((r) => setTimeout(r, 2000 * (attempt + 1)));
      }
    }
  }
}
async function one(m: M, i: number) {
  {
    const mCountry = typeof m.context?.country === "string" ? (m.context.country as string) : null;
    const blockRes = m.blocked_by_id ? null : await bot.rpc("find_mention_block", { p_entity_kind: "account", p_raw_text: m.raw_text, p_target: null, p_country: mCountry ?? undefined });
    const blocked = m.blocked_by_id !== null || ((blockRes?.data as unknown[] | null) ?? []).length > 0 || !!blockRes?.error;
    const matches = mCountry ? await bot.rpc("top_account_matches", { p_name: m.raw_text, p_country_code: mCountry.toUpperCase(), p_limit: 12 }) : { data: [], error: null };
    if (matches.error) throw new Error(matches.error.message);
    const cands = ((matches.data ?? []) as { account_id: string; score: number }[]).map((c) => ({ accountId: c.account_id, score: c.score, country: null as string | null }));
    const strong = [...new Set(cands.filter((c) => c.score >= 0.6).map((c) => c.accountId))];
    if (strong.length) {
      const { data } = await admin.from("account").select("id, country_code").in("id", strong);
      const cc = new Map((data ?? []).map((a) => [a.id, a.country_code]));
      for (const c of cands) c.country = cc.get(c.accountId) ?? null;
    }
    const hist = await admin.from("audit_log").select("new_value, reason").eq("entity_table", "mention").eq("entity_id", m.id).eq("field", "resolution");
    const decidedByPerson = (hist.data ?? []).some((r) => ["linked", "created", "dismissed"].includes(String(r.new_value)) || (r.reason ?? "").startsWith("undone"));
    const d = nameAutoLink({ rawText: m.raw_text, mentionCountry: mCountry, blocked, decidedByPerson, candidates: cands });
    const p = parked.get(m.id) as { n: number; questions: Record<string, number> };
    results.push({ mentionId: m.id, rank: i, rawText: m.raw_text, country: mCountry?.toUpperCase() ?? null, parked: p.n, questions: p.questions, decision: d.link ? "would link" : d.why, accountId: d.link ? d.accountId : null, candidates: cands.filter((c) => c.score >= 0.4).slice(0, 5) });
    if (results.length % 250 === 0) console.error(`${results.length}/${pending.length}`);
  }
}
await Promise.all(Array.from({ length: 4 }, work));
results.sort((a, b) => a.rank - b.rank);
fs.writeFileSync(out, JSON.stringify({ at: new Date().toISOString(), namesWithParked: order.length, pending: pending.length, results }));
const tally = new Map<string, number>();
for (const r of results) tally.set(r.decision, (tally.get(r.decision) ?? 0) + 1);
console.error(JSON.stringify(Object.fromEntries(tally)));
