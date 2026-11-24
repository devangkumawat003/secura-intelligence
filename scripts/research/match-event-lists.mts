/**
 * Read-only (owner, 23 Nov 2026, plan ~/.claude/plans/major-events-coverage.md, Phase 3): find which of our accounts and
 * partners are named on saved event pages (exhibitor lists, sponsor pages, speaker lists, programmes). It checks every SSP
 * account, every partner (priority first) and the Tier 1–2 DFR accounts (--all: every tier; --secura-crm: only the accounts linked to a FlytForce company tagged Secura), by name, alias and website domain, and prints
 * CANDIDATES only, with the words around each hit. A researcher confirms each one against the page (same legal name or
 * website; a namesake is dropped) before anything is loaded. Writes nothing to the database.
 *   npx tsx --env-file=.env.local --import ./scripts/seed/real/register.mjs scripts/research/match-event-lists.mts <page id…> [--ids file] [--json out.json]
 */
import fs from "node:fs";
import { jobDb } from "@/modules/collectors/server/db";

const args = process.argv.slice(2);
const flag = (k: string) => { const i = args.indexOf(k); return i >= 0 ? args[i + 1] : undefined; };
const idsFile = flag("--ids");
const jsonOut = flag("--json");
// --all: every DFR account, any tier (owner, 18 Nov 2026: events count all our accounts, the tier list keeps changing).
const ALL_DFR = args.includes("--all");
// --secura-crm (owner, 24 Nov 2026, S-local-115): check only the accounts linked to a FlytForce company tagged Secura, any segment.
const SECURA_CRM = args.includes("--secura-crm");
const ids = [
  ...args.filter((a, i) => !a.startsWith("--") && args[i - 1] !== "--ids" && args[i - 1] !== "--json"),
  ...(idsFile ? fs.readFileSync(idsFile, "utf8").split(/\s+/).filter((x) => /^[0-9a-f-]{36}$/.test(x)) : []),
];
if (!ids.length) { console.error("give saved page ids"); process.exit(1); }

const db = jobDb();
const { readSnapshot } = await import("@/modules/extraction/server");

type Target = { accountId: string; name: string; group: "ssp" | "partner" | "priority partner" | "dfr" | "flytforce secura"; country: string | null; domain: string | null; terms: string[] };

async function all<T>(q: (from: number, to: number) => PromiseLike<{ data: T[] | null; error: { message: string } | null }>): Promise<T[]> {
  const out: T[] = [];
  for (let f = 0; ; f += 1000) {
    const { data, error } = await q(f, f + 999);
    if (error) throw new Error(error.message);
    out.push(...(data ?? []));
    if ((data ?? []).length < 1000) break;
  }
  return out;
}

const ssp = await all<{ id: string; canonical_name: string; country_code: string | null; domain: string | null }>((f, t) =>
  db.from("account").select("id, canonical_name, country_code, domain").eq("segment", "ssp").is("merged_into_id", null).range(f, t) as never);
const partners = await all<{ account_id: string; is_priority: boolean; account: { canonical_name: string; country_code: string | null; domain: string | null; merged_into_id: string | null } | null }>((f, t) =>
  db.from("partner").select("account_id, is_priority, account:account_id(canonical_name, country_code, domain, merged_into_id)").range(f, t) as never);
const dfr = await all<{ account_id: string; canonical_name: string; country_code: string | null; domain: string | null }>((f, t) =>
  (ALL_DFR
    ? db.from("v_dfr_account_profile").select("account_id, canonical_name, country_code, domain").not("account_id", "is", null) // any tier, unscored too
    : db.from("v_dfr_account_profile").select("account_id, canonical_name, country_code, domain").in("tier", [1, 2])
  ).order("account_id").range(f, t) as never);

const targets = new Map<string, Target>();
const add = (accountId: string, name: string, group: Target["group"], country: string | null, domain: string | null) => {
  if (!targets.has(accountId)) targets.set(accountId, { accountId, name, group, country, domain, terms: [] });
};
for (const p of partners) if (p.account && !p.account.merged_into_id && !/^(flytbase|unassigned)/i.test(p.account.canonical_name))
  add(p.account_id, p.account.canonical_name, p.is_priority ? "priority partner" : "partner", p.account.country_code, p.account.domain);
for (const a of ssp) add(a.id, a.canonical_name, "ssp", a.country_code, a.domain);
for (const a of dfr) add(a.account_id, a.canonical_name, "dfr", a.country_code, a.domain);
if (SECURA_CRM) {
  const links = await all<{ account_id: string }>((f, t) =>
    db.from("crm_link").select("account_id").eq("crm_system", "flytforce").neq("kind", "contact").ilike("pod", "secura").is("gone_at", null).not("account_id", "is", null).order("id").range(f, t) as never);
  const keep = new Set(links.map((l) => l.account_id));
  const missing = [...keep].filter((id) => !targets.has(id));
  for (let i = 0; i < missing.length; i += 200) {
    const { data, error } = await db.from("account").select("id, canonical_name, country_code, domain, merged_into_id").in("id", missing.slice(i, i + 200));
    if (error) throw new Error(error.message);
    for (const a of data ?? []) if (!a.merged_into_id) add(a.id, a.canonical_name, "flytforce secura", a.country_code, a.domain);
  }
  for (const id of [...targets.keys()]) if (!keep.has(id)) targets.delete(id);
}

// The alias table is read in chunks (the id list is long).
const aliases: Array<{ account_id: string; alias: string }> = [];
const idList = [...targets.keys()];
for (let i = 0; i < idList.length; i += 200) {
  const chunk = idList.slice(i, i + 200);
  aliases.push(...(await all<{ account_id: string; alias: string }>((f, t) => db.from("account_alias").select("account_id, alias").in("account_id", chunk).order("account_id").range(f, t) as never)));
}

const norm = (s: string) => ` ${s.normalize("NFKD").replace(/\p{M}/gu, "").toLowerCase().replace(/&/g, " and ").replace(/[^a-z0-9]+/g, " ").trim()} `;
const LEGAL = /\b(inc|incorporated|ltd|limited|llc|plc|bv|b v|nv|n v|sa|s a|sas|sarl|gmbh|ag|ab|as|oy|spa|srl|co|corp|corporation|company|pty)\b/g;
// Words that alone match too much; a term made only of these is dropped.
const GENERIC = new Set(["security", "protection", "services", "service", "group", "solutions", "systems", "international", "global", "the", "and", "of", "safety", "fire", "police", "drone", "drones", "technology", "technologies", "uk", "us", "usa", "europe", "holding", "holdings"]);
const termsFor = (name: string): string[] => {
  const full = norm(name).trim();
  const core = full.replace(LEGAL, " ").replace(/\s+/g, " ").trim();
  // A 3-letter name (DJI, ADT, MSS) counts only as the whole name, as a separate word (batch 7, 23 Nov 2026: DJI was never matched).
  return [...new Set([full, core])].filter((t) => (t.length >= 4 || (t.length === 3 && !t.includes(" "))) && t.split(" ").some((w) => !GENERIC.has(w)));
};
for (const t of targets.values()) t.terms = termsFor(t.name);
for (const a of aliases) { const t = targets.get(a.account_id); if (t) t.terms.push(...termsFor(a.alias)); }
for (const t of targets.values()) t.terms = [...new Set(t.terms)];

type Hit = { page: string; url: string | null; accountId: string; name: string; group: string; country: string | null; matched: string; via: "name" | "domain"; words: string };
const hits: Hit[] = [];
for (const id of ids) {
  const { data: it, error: itErr } = await db.from("source_item").select("id, url, snapshot_path").eq("id", id).maybeSingle();
  if (itErr) throw new Error(`page ${id}: ${itErr.message}`);
  if (!it) { console.log(`=== ${id}: not found`); continue; }
  const raw = (await readSnapshot(db as never, it.snapshot_path ?? null)) ?? "";
  const text = norm(raw);
  const lowerRaw = raw.toLowerCase();
  let n = 0;
  for (const t of targets.values()) {
    let matched: string | null = null;
    let via: Hit["via"] = "name";
    for (const term of t.terms) if (text.includes(` ${term} `)) { matched = term; break; }
    if (!matched && t.domain && t.domain.length >= 6 && lowerRaw.includes(t.domain.toLowerCase())) { matched = t.domain; via = "domain"; }
    if (!matched) continue;
    const at = via === "domain" ? lowerRaw.indexOf(t.domain!.toLowerCase()) : -1; // domain checked above
    const words = via === "domain"
      ? raw.slice(Math.max(0, at - 80), at + 80)
      : (() => { const first = matched.split(" ")[0] ?? matched; const i = lowerRaw.normalize("NFKD").replace(/\p{M}/gu, "").indexOf(first); return i >= 0 ? raw.slice(Math.max(0, i - 80), i + 120) : ""; })();
    hits.push({ page: id, url: it.url, accountId: t.accountId, name: t.name, group: t.group, country: t.country, matched, via, words: words.replace(/\s+/g, " ").trim() });
    n++;
  }
  console.log(`=== ${id} ${it.url ?? ""} · ${raw.length} chars · ${n} candidates`);
}
const order = { "priority partner": 0, ssp: 1, partner: 2, "dfr": 3, "flytforce secura": 4 } as Record<string, number>;
hits.sort((a, b) => a.page.localeCompare(b.page) || (order[a.group] ?? 9) - (order[b.group] ?? 9) || a.name.localeCompare(b.name));
for (const h of hits) console.log(`${h.page.slice(0, 8)} [${h.group}] ${h.name}${h.country ? ` (${h.country})` : ""} ← "${h.matched}" (${h.via}) … ${h.words}`);
console.log(`\n${targets.size} accounts checked (${ssp.length} SSP, ${partners.length} partner rows, ${dfr.length} DFR, ${ALL_DFR ? "every tier" : "Tier 1-2"}${SECURA_CRM ? ", only FlytForce accounts tagged Secura" : ""}) · ${hits.length} candidates on ${ids.length} pages. Candidates only: confirm each on the page before loading.`);
if (jsonOut) fs.writeFileSync(jsonOut, JSON.stringify(hits, null, 1));
process.exit(0);
