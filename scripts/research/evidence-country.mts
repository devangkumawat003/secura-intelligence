/**
 * Read-only: the evidence tables of one country's study, straight from the database (owner decisions 16, 17).
 * Per agency type: accounts, accounts with an accepted fact, with a drone stage, with a dock fact, suggestions still
 * waiting; then every dock fact (vendor, model, count, confidence) and every accepted stage, newest first.
 * Prints Markdown to stdout; the person writing <cc>/evidence.md adds the words around it.
 *   npx tsx --env-file=.env.local --import ./scripts/seed/real/register.mjs scripts/research/evidence-country.mts <cc>
 */
import { jobDb } from "@/modules/collectors/server/db";
const db = jobDb();
const CC = (process.argv[2] ?? "").toUpperCase();
if (!/^[A-Z]{2}$/.test(CC)) throw new Error("usage: evidence-country.mts <cc>");
type Row = Record<string, unknown>;
const all = async (q: (f: number, t: number) => PromiseLike<{ data: unknown[] | null; error: unknown }>) => { const out: Row[] = []; for (let f = 0; ; f += 1000) { const { data, error } = await q(f, f + 999); if (error) throw error; out.push(...((data ?? []) as Row[])); if ((data ?? []).length < 1000) break; } return out; };
const accs = await all((f, t) => db.from("account").select("id, canonical_name, native_name").eq("country_code", CC).is("merged_into_id", null).range(f, t));
const ids = accs.map((a) => String(a.id));
const chunk = async (fn: (part: string[]) => Promise<Row[]>) => { const out: Row[] = []; for (let i = 0; i < ids.length; i += 150) out.push(...(await fn(ids.slice(i, i + 150)))); return out; };
const prof = await chunk(async (p) => all((f, t) => db.from("account_dfr_profile").select("account_id, agency_type").in("account_id", p).range(f, t)));
const claims = await chunk(async (p) => all((f, t) => db.from("claim").select("id, subject_account_id, claim_type, value, stage, confidence, event_date").in("subject_account_id", p).range(f, t)));
const open = await chunk(async (p) => all((f, t) => db.from("research_answer").select("account_id").in("account_id", p).eq("status", "proposed").range(f, t)));
const type = new Map(prof.map((p) => [String(p.account_id), String(p.agency_type)]));
const name = new Map(accs.map((a) => [String(a.id), String(a.canonical_name)]));
const by = <T,>(rows: Row[], k: (r: Row) => string, v: (r: Row) => T) => { const m = new Map<string, T[]>(); for (const r of rows) { const key = k(r); m.set(key, [...(m.get(key) ?? []), v(r)]); } return m; };
const claimAcc = by(claims, (c) => String(c.subject_account_id), (c) => c);
const openAcc = by(open, (o) => String(o.account_id), () => 1);
const types = [...new Set(accs.map((a) => type.get(String(a.id)) ?? "(no type)"))].sort();
console.log(`| Agency type | Accounts | With an accepted fact | With a drone stage | With a dock fact | Suggestions waiting |\n| --- | --- | --- | --- | --- | --- |`);
const tot = [0, 0, 0, 0, 0];
for (const t of types) {
  const as = accs.filter((a) => (type.get(String(a.id)) ?? "(no type)") === t).map((a) => String(a.id));
  const withFact = as.filter((a) => claimAcc.has(a)).length;
  const withStage = as.filter((a) => (claimAcc.get(a) ?? []).some((c) => c.claim_type === "stage" || c.claim_type === "initiative")).length;
  const withDock = as.filter((a) => (claimAcc.get(a) ?? []).some((c) => c.claim_type === "dock_deployment")).length;
  const waiting = as.reduce((s, a) => s + (openAcc.get(a)?.length ?? 0), 0);
  [as.length, withFact, withStage, withDock, waiting].forEach((n, i) => (tot[i]! += n));
  console.log(`| ${t} | ${as.length} | ${withFact} | ${withStage} | ${withDock} | ${waiting} |`);
}
console.log(`| **Total** | ${tot.join(" | ")} |`);
console.log(`\n**Dock facts**\n\n| Account | Vendor | Model | Count | Confidence |\n| --- | --- | --- | --- | --- |`);
for (const c of claims.filter((x) => x.claim_type === "dock_deployment")) { const v = (c.value ?? {}) as Record<string, unknown>; console.log(`| ${name.get(String(c.subject_account_id))} | ${v.vendor ?? "not stated"} | ${v.model ?? ""} | ${v.count ?? ""} | ${c.confidence} |`); }
const ctype = by(claims, (c) => String(c.claim_type), () => 1);
console.log(`\n**Accepted facts by type:** ${[...ctype].map(([k, v]) => `${k} ${v.length}`).join(" · ")}`);
console.log(`\n**Accounts with accepted facts, most first**\n`);
for (const [a, cs] of [...claimAcc].sort((x, y) => y[1].length - x[1].length)) { const st = cs.filter((c) => c.claim_type === "stage").map((c) => `${String(c.stage ?? "?")} · ${String(c.confidence)}${c.event_date ? ` (${String(c.event_date).slice(0, 7)})` : ""}`); console.log(`- ${name.get(a)} (${type.get(a) ?? "?"}): ${cs.length} facts${st.length ? ` · stages: ${[...new Set(st)].join(", ")}` : ""}`); }
