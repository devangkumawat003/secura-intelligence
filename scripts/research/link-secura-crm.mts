// Secura CRM events, step 1 (owner, 24 Nov 2026): link the FlytForce companies tagged Secura (pod 'secura') to the
// accounts we already hold. Plan: ~/.claude/plans/merry-weaving-planet-of-bf74d2df-b966-4a3f-8e99-9402da4aec67.md (Step 3).
//
// For each unlinked, un-gone, Secura-pod FlytForce company (kind <> contact):
//   1. exact website domain on account.domain (scheme, www., path removed; free-mail / social domains ignored);
//   2. exact normalised name on account.canonical_name or account_alias, same country when the CRM row has one;
//   3. top_account_matches (the app's own similarity) for names scoring 0.4 and up: listed for the owner, never linked.
// Exactly one account by domain (and its name plausibly the same organisation), or exactly one by exact name → linked
// with confirm_crm_link, signed in as the delegated approver. Merged accounts resolve to their winner. Pairs a person
// rejected before (crm_link.rejected_account_ids) are never linked. No account is created. CRM data never reaches an AI.
//
// Dry run by default; --write applies. Log: docs/research/secura-crm-events-2026-11-24/link-log.txt.
// Always writes docs/research/secura-crm-events-2026-11-24/unlinked-after-link.json from a fresh read at the end.
import { createHash } from "node:crypto";
import { mkdirSync, writeFileSync } from "node:fs";
import { createClient } from "@supabase/supabase-js";

const WRITE = process.argv.includes("--write");
const OUT_DIR = "docs/research/secura-crm-events-2026-11-24";
const LOG = `${OUT_DIR}/link-log.txt`;
const JSON_OUT = `${OUT_DIR}/unlinked-after-link.json`;

const password = `${createHash("sha256").update("secura-p3-db-tests:approver").digest("hex").slice(0, 24)}Aa1!`;
// Non-null: both are set in .env.local; a missing one fails the sign-in below.
const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, { auth: { persistSession: false } });
const { error: signErr } = await db.auth.signInWithPassword({ email: "p3-test-approver@flytbase.com", password });
if (signErr) throw signErr;

type Account = { id: string; kind: string; canonical_name: string; country_code: string | null; domain: string | null; merged_into_id: string | null };
type Link = {
  id: string; crm_name: string; kind: string; crm_status: string | null; industry: string | null; pod: string | null;
  account_id: string | null; candidate_account_id: string | null; candidate_score: number | null; rejected_account_ids: string[];
  details: { domain?: string | null; country?: string | null; region?: string | null } | null;
};

// The query builder's type changes with every filter; a research script only needs it to stay a query.
type Q = ReturnType<ReturnType<typeof db.from>["select"]>;
async function all<T>(table: string, cols: string, filter?: (q: Q) => Q): Promise<T[]> {
  const out: T[] = [];
  for (let from = 0; ; from += 1000) {
    let q = db.from(table).select(cols).order("id").range(from, from + 999) as unknown as Q;
    if (filter) q = filter(q);
    const { data, error } = await q;
    if (error) throw error;
    out.push(...((data ?? []) as T[]));
    if (!data || data.length < 1000) break;
  }
  return out;
}

const FREE_DOMAINS = new Set([
  "gmail.com", "googlemail.com", "yahoo.com", "hotmail.com", "outlook.com", "live.com", "icloud.com", "aol.com", "proton.me",
  "protonmail.com", "linkedin.com", "facebook.com", "instagram.com", "twitter.com", "x.com", "youtube.com", "google.com",
  "wixsite.com", "wordpress.com", "blogspot.com", "sites.google.com",
]);
export function normDomain(raw: string | null | undefined): string | null {
  if (!raw) return null;
  let d = raw.trim().toLowerCase();
  d = d.replace(/^[a-z]+:\/\//, "").replace(/^www\d?\./, "");
  d = d.split(/[/?#]/)[0] ?? "";
  d = d.replace(/:\d+$/, "").replace(/\.$/, "");
  if (!d || !d.includes(".") || FREE_DOMAINS.has(d)) return null;
  return d;
}
export function normName(raw: string | null | undefined): string | null {
  if (!raw) return null;
  const s = raw.normalize("NFKD").replace(/[̀-ͯ]/g, "").toLowerCase()
    .replace(/&/g, " and ").replace(/[^\p{L}\p{N}]+/gu, " ").replace(/\s+/g, " ").trim();
  return s || null;
}
// pg_trgm-style similarity, only used to sanity-check a domain hit against the names (never to link on its own).
function trigrams(s: string): Set<string> {
  const out = new Set<string>();
  for (const w of (normName(s) ?? "").split(" ").filter(Boolean)) {
    const p = `  ${w} `;
    for (let i = 0; i + 3 <= p.length; i++) out.add(p.slice(i, i + 3));
  }
  return out;
}
function sim(a: string, b: string): number {
  const A = trigrams(a), B = trigrams(b);
  if (!A.size || !B.size) return 0;
  let n = 0;
  for (const t of A) if (B.has(t)) n++;
  return n / (A.size + B.size - n);
}
// Department words: a domain shared by a city and its police or fire department must not link the department to the city.
const DEPT = /\b(police|sheriff|fire|rescue|ems|ambulance|polic[ií]a|politie|polizei|pompiers|bomberos|bombeiros|gendarmerie|guardia|carabinieri|emergency|security|seguridad|securite)\b/;
function deptWords(s: string): Set<string> {
  return new Set((normName(s) ?? "").split(" ").filter((w) => DEPT.test(w)));
}

// Compact name (rule added after the first dry run, 24 Nov 2026): the CRM often writes a company as its website label
// ("Lugnsecurity", "Martinfablet") or with a legal form or a country added ("Securiton GmbH", "Traf Signal Panama").
// Key = normalised words without legal forms at either end and (CRM side) without a trailing country name, spaces removed.
// Linked only when exactly one account has that key in the same country; a trailing country name becomes the country.
const LEGAL = new Set([
  "gmbh", "ag", "kg", "ltd", "limited", "inc", "incorporated", "llc", "llp", "plc", "corp", "corporation", "co", "sia", "doo",
  "d o o", "sarl", "sas", "sa", "srl", "spa", "bv", "nv", "ab", "as", "asa", "oy", "oyj", "aps", "kk", "pty", "pte", "bhd",
  "berhad", "sdn", "株式会社", "kabushiki kaisha", "s a", "s l", "sl", "ltda", "eirl", "cia",
]);
const GENERIC = new Set(["police", "prison", "security", "municipality", "city", "county", "council", "fire", "department",
  "drones", "drone", "solutions", "systems", "technologies", "technology", "group", "services", "the", "of", "and", "sec"]);
const regionNames = new Intl.DisplayNames(["en"], { type: "region" });
const COUNTRY_BY_NAME = new Map<string, string>();
for (let i = 65; i <= 90; i++) for (let j = 65; j <= 90; j++) {
  const code = String.fromCharCode(i, j);
  try {
    const name = regionNames.of(code);
    if (name && name !== code) COUNTRY_BY_NAME.set(normName(name) ?? "", code);
  } catch { /* not a region code */ }
}
for (const [n, c] of [["uk", "GB"], ["usa", "US"], ["holland", "NL"], ["deutschland", "DE"]] as const) COUNTRY_BY_NAME.set(n, c);
function stripLegal(words: string[]): string[] {
  let w = [...words];
  for (let changed = true; changed && w.length > 1; ) {
    changed = false;
    for (const n of [2, 1]) {
      if (w.length > n && LEGAL.has(w.slice(-n).join(" "))) { w = w.slice(0, -n); changed = true; break; }
      if (w.length > n && LEGAL.has(w.slice(0, n).join(" "))) { w = w.slice(n); changed = true; break; }
    }
  }
  return w;
}
function compactKey(words: string[]): string | null {
  if (!words.length || words.every((x) => GENERIC.has(x))) return null;
  const k = words.join("");
  return k.length >= 5 ? k : null;
}
function crmCompact(name: string): { key: string | null; country: string | null } {
  const spaced = name.replace(/([\p{Script=Latin}\p{N}])([\p{Script=Han}\p{Script=Hiragana}\p{Script=Katakana}])/gu, "$1 $2");
  let words = stripLegal((normName(spaced) ?? "").split(" ").filter(Boolean));
  let country: string | null = null;
  for (const n of [3, 2, 1]) {
    if (words.length > n) {
      const c = COUNTRY_BY_NAME.get(words.slice(-n).join(" "));
      if (c) { country = c; words = stripLegal(words.slice(0, -n)); break; }
    }
  }
  return { key: compactKey(words), country };
}
const accCompact = (name: string) => compactKey(stripLegal((normName(name) ?? "").split(" ").filter(Boolean)));
const GENERIC_TLD_LABELS = new Set(["co", "com", "org", "net", "gov", "gob", "ac", "edu"]);
function domainLabel(d: string | null): string | null {
  if (!d) return null;
  const parts = d.split(".").filter((p) => !GENERIC_TLD_LABELS.has(p));
  const label = parts.length >= 2 ? parts[parts.length - 2] : parts[0];
  return label && label.length >= 6 ? label.replace(/-/g, "") : null;
}
const emailDomain = (s: string) => {
  const m = s.trim().match(/^[^\s@]+@([a-z0-9.-]+\.[a-z]{2,})$/i);
  return m ? normDomain(m[1]) : null;
};

const accounts = await all<Account>("account", "id, kind, canonical_name, country_code, domain, merged_into_id");
const byId = new Map(accounts.map((a) => [a.id, a]));
function winner(id: string): Account | null {
  let a = byId.get(id);
  for (let i = 0; a?.merged_into_id && i < 10; i++) a = byId.get(a.merged_into_id);
  return a && !a.merged_into_id ? a : null;
}
const aliases = await all<{ account_id: string; alias: string }>("account_alias", "id, account_id, alias");
const namesOf = new Map<string, Set<string>>();
const byDomain = new Map<string, Set<string>>();
const byName = new Map<string, Set<string>>();
function add(m: Map<string, Set<string>>, k: string | null, v: string) {
  if (!k) return;
  if (!m.has(k)) m.set(k, new Set());
  m.get(k)?.add(v);
}
for (const a of accounts) {
  const w = winner(a.id);
  if (!w) continue;
  add(byDomain, normDomain(a.domain), w.id);
  add(byName, normName(a.canonical_name), w.id);
  add(namesOf, w.id, a.canonical_name);
}
for (const al of aliases) {
  const w = winner(al.account_id);
  if (!w) continue;
  add(byName, normName(al.alias), w.id);
  add(namesOf, w.id, al.alias);
}
// Websites of other CRM rows (any CRM, not contacts) already linked to an account: same website → that account.
const linkedRows = await all<{ account_id: string; details: { domain?: string | null } | null }>(
  "crm_link", "id, account_id, details", (q) => q.neq("kind", "contact").is("gone_at", null).not("account_id", "is", null));
const byCrmDomain = new Map<string, Set<string>>();
for (const r of linkedRows) {
  const w = winner(r.account_id);
  if (w) add(byCrmDomain, normDomain(r.details?.domain), w.id);
}
const byCompact = new Map<string, Set<string>>();
for (const [id, names] of namesOf) for (const n of names) add(byCompact, accCompact(n), id);

const links = await all<Link>(
  "crm_link",
  "id, crm_name, kind, crm_status, industry, pod, account_id, candidate_account_id, candidate_score, rejected_account_ids, details",
  (q) => q.eq("crm_system", "flytforce").neq("kind", "contact").ilike("pod", "secura").is("gone_at", null),
);
const todo = links.filter((l) => !l.account_id);
const linkedBefore = links.length - todo.length;

const lines: string[] = [];
const log = (s: string) => { lines.push(s); console.log(s); };
const show = (id: string) => {
  const a = byId.get(id);
  return a ? `${a.canonical_name} [${a.country_code ?? "--"}, ${a.kind}${a.domain ? `, ${a.domain}` : ""}] ${a.id}` : id;
};
const bestSim = (crmName: string, accountId: string) =>
  Math.max(0, ...[...(namesOf.get(accountId) ?? [])].map((n) => sim(crmName, n)));

log(`link-secura-crm ${WRITE ? "WRITE" : "DRY RUN"} ${new Date().toISOString()}`);
log(`Secura-pod FlytForce companies (un-gone, not contacts): ${links.length}; linked before: ${linkedBefore}; unlinked: ${todo.length}`);

type Decision = { link: Link; how: "domain" | "name"; account: string } | null;
const linked: { link: Link; how: string; account: string }[] = [];
const held: { link: Link; why: string; cands: string[] }[] = [];
const none: Link[] = [];
const compactHow = new Map<string, string>();
// Spot-check findings from the dry run (24 Nov 2026): likely the same organisation, but not exact, so for the owner.
const REVIEWER_NOTES: Record<string, { note: string; account: string }> = {
  "3fd5d14e-c1c9-4bb0-ac5e-2fc4475b8dec": { note: "Norfolk PD is most likely Norfolk Constabulary (NPCC trial force)", account: "b281171e-67c2-4690-a732-0fdbdf0a3f47" },
  "3a38c106-65ed-4934-8d0f-415e0f6d4299": { note: "GPMLM (martinique.port.fr) reads as Grand Port Maritime de la Martinique", account: "a779b0eb-dd49-49c3-b055-bdc1c5e1f5c6" },
  "1d81ea06-c5f5-4e74-a579-da7a2f0d900b": { note: "\"Port of Martinqueue\" looks like a misspelling of Port of Martinique", account: "a779b0eb-dd49-49c3-b055-bdc1c5e1f5c6" },
  "fe6ae16b-bbec-4369-a9b7-9be9f0f99a56": { note: "Sky Air LLP (skyair.kz) vs the account Skyair KZ (no country, no website)", account: "a27520fc-4c0e-4461-ae35-a1470b69404b" },
  "691d7925-a6b0-4f2b-8607-752d054ccdfd": { note: "FD Munich: Federal Police Directorate Munich or Munich fire department (Branddirektion), unclear", account: "07193b0a-da81-4479-b57a-de2d8a1848eb" },
};

for (const l of todo) {
  const country = l.details?.country?.trim().toUpperCase() || null;
  // A company written as a work email (e.g. "name@force.police.uk") is matched on the email's domain.
  const fromEmail = emailDomain(l.crm_name ?? "");
  const dom = normDomain(l.details?.domain) ?? fromEmail;
  const nm = fromEmail ? null : normName(l.crm_name);
  const rejected = new Set(l.rejected_account_ids ?? []);
  const inCountry = (id: string) => {
    const a = byId.get(id);
    return !country || !a?.country_code || a.country_code === country;
  };
  const notes: string[] = [];
  let decision: Decision = null;

  // 1. Exact domain.
  let domHits = dom ? [...(byDomain.get(dom) ?? [])].filter((id) => !rejected.has(id)) : [];
  if (dom && domHits.length === 0) {
    domHits = [...(byCrmDomain.get(dom) ?? [])].filter((id) => !rejected.has(id));
    if (domHits.length) compactHow.set(l.id, `website ${dom} of another CRM row linked to this account`);
  }
  // 2. Exact name, same country (or either side unknown).
  const nameAll = nm ? [...(byName.get(nm) ?? [])].filter((id) => !rejected.has(id)) : [];
  const nameHits = nameAll.filter(inCountry);

  if (domHits.length === 1) {
    const id = domHits[0] as string;
    const s = bestSim(l.crm_name, id);
    const crmDept = deptWords(l.crm_name);
    const accDept = new Set([...(namesOf.get(id) ?? [])].flatMap((n) => [...deptWords(n)]));
    const deptMismatch = [...crmDept].some((w) => !accDept.has(w)) || (crmDept.size === 0 && accDept.size > 0);
    if (nameHits.length >= 1 && !nameHits.includes(id)) {
      notes.push(`domain ${dom} → ${show(id)} but exact name → ${nameHits.map(show).join(" | ")}`);
    } else if (!inCountry(id)) {
      notes.push(`domain ${dom} → ${show(id)} in another country than ${country}`);
    } else if (nameHits.includes(id) || fromEmail || (s >= 0.3 && !deptMismatch)) {
      decision = { link: l, how: "domain", account: id };
    } else {
      notes.push(`domain ${dom} → ${show(id)}, names differ (similarity ${s.toFixed(2)}${deptMismatch ? ", department words differ" : ""})`);
    }
  } else if (domHits.length > 1) {
    notes.push(`domain ${dom} → ${domHits.length} accounts: ${domHits.map(show).join(" | ")}`);
  }

  if (!decision && notes.length === 0) {
    if (nameHits.length === 1) decision = { link: l, how: "name", account: nameHits[0] as string };
    else if (nameHits.length > 1) notes.push(`exact name → ${nameHits.length} accounts: ${nameHits.map(show).join(" | ")}`);
    else if (nameAll.length) notes.push(`exact name only in another country: ${nameAll.map(show).join(" | ")}`);
  }

  // 2b. Compact name (legal form / country removed, spaces removed), or the website label as a compact name.
  if (!decision && notes.length === 0 && nm) {
    const c = crmCompact(l.crm_name);
    const ctry = country ?? c.country;
    const okCountry = (id: string) => {
      const a = byId.get(id);
      if (c.country && country && c.country !== country) return false;
      return !ctry || !a?.country_code || a.country_code === ctry;
    };
    const tries: [string, string | null][] = [["compact name", c.key], ["website label", domainLabel(dom)]];
    for (const [how, key] of tries) {
      if (!key) continue;
      const all = [...(byCompact.get(key) ?? [])].filter((id) => !rejected.has(id));
      const hits = all.filter(okCountry);
      if (hits.length === 1) {
        const id = hits[0] as string;
        const a = byId.get(id);
        // An account with no country cannot be checked against a stated country: hold it.
        if (ctry && !a?.country_code) { notes.push(`${how} "${key}" → ${show(id)} (account has no country, CRM says ${ctry})`); break; }
        // An account whose own website differs from the CRM's: hold it.
        if (dom && a?.domain && normDomain(a.domain) !== dom) { notes.push(`${how} "${key}" → ${show(id)} but its website is not ${dom}`); break; }
        decision = { link: l, how: how === "compact name" ? "name" : "domain", account: id };
        compactHow.set(l.id, `${how} "${key}"${c.country ? ` (country from the name: ${c.country})` : ""}`);
        break;
      }
      if (hits.length > 1) { notes.push(`${how} "${key}" → ${hits.length} accounts: ${hits.map(show).join(" | ")}`); break; }
      if (all.length) { notes.push(`${how} "${key}" only in another country: ${all.map(show).join(" | ")}`); break; }
    }
  }

  if (decision) {
    linked.push(decision);
    continue;
  }

  // 3. Similar names (the app's own similarity, through top_account_matches), 0.4 and up.
  const cands: string[] = [];
  if (l.crm_name?.trim()) {
    const { data, error } = await db.rpc("top_account_matches", { p_name: l.crm_name.trim(), p_country_code: country, p_limit: 3 });
    if (error) throw error;
    for (const m of (data ?? []) as { account_id: string; matched_alias: string; score: number }[]) {
      if (m.score < 0.4 || rejected.has(m.account_id)) continue;
      cands.push(`${m.score.toFixed(2)} "${m.matched_alias}" → ${show(m.account_id)}`);
    }
  }
  if (l.candidate_account_id && !rejected.has(l.candidate_account_id)) {
    cands.push(`sync candidate ${Number(l.candidate_score).toFixed(2)} → ${show(l.candidate_account_id)}`);
  }
  const rn = REVIEWER_NOTES[l.id];
  if (rn) { notes.push(`reviewer note (dry-run spot check): ${rn.note}`); cands.push(`reviewer → ${show(rn.account)}`); }
  if (notes.length || cands.length) held.push({ link: l, why: notes.join("; "), cands: [...new Set(cands)] });
  else none.push(l);
}

const head = (l: Link) =>
  `${l.crm_name} | ${l.kind}/${l.crm_status ?? "-"} | ${l.details?.country ?? "--"} | ${l.details?.domain ?? "no website"} | link ${l.id}`;

log(`\n== LINKED (${linked.length}: by domain ${linked.filter((x) => x.how === "domain").length}, by name ${linked.filter((x) => x.how === "name").length})`);
for (const x of linked) {
  const via = compactHow.get(x.link.id);
  log(`${WRITE ? "LINK" : "WOULD LINK"} by ${x.how}${via ? ` (${via})` : ""}: ${head(x.link)}\n    → ${show(x.account)}`);
}

log(`\n== FOR THE OWNER (${held.length})`);
for (const h of held) {
  log(`${head(h.link)}`);
  if (h.why) log(`    ${h.why}`);
  for (const c of h.cands) log(`    candidate ${c}`);
}
log(`\n== NO CANDIDATE (${none.length})`);
for (const l of none) log(head(l));

let ok = 0, failed = 0;
if (WRITE) {
  for (const x of linked) {
    const { error } = await db.rpc("confirm_crm_link", { p_link_id: x.link.id, p_account_id: x.account });
    if (error) { failed++; log(`FAIL ${x.link.id}: ${error.message}`); } else ok++;
  }
  log(`\nconfirm_crm_link: ${ok} ok, ${failed} failed`);
}

mkdirSync(OUT_DIR, { recursive: true });
writeFileSync(LOG, `${lines.join("\n")}\n`);

// Fresh read: every Secura-pod company still unlinked.
const after = await all<Link>(
  "crm_link",
  "id, crm_name, kind, crm_status, industry, pod, account_id, candidate_account_id, candidate_score, rejected_account_ids, details",
  (q) => q.eq("crm_system", "flytforce").neq("kind", "contact").ilike("pod", "secura").is("gone_at", null).is("account_id", null),
);
const heldById = new Map(held.map((h) => [h.link.id, h]));
const rows = after
  .map((l) => {
    const h = heldById.get(l.id);
    return {
      crm_link_id: l.id,
      crm_name: l.crm_name,
      kind: l.kind,
      crm_status: l.crm_status,
      country: l.details?.country ?? null,
      region: l.details?.region ?? null,
      domain: l.details?.domain ?? null,
      industry: l.industry,
      is_customer: l.kind === "customer",
      is_partner: l.kind === "partner",
      is_open_deal: l.crm_status === "open_deal",
      create_next_step: l.kind === "customer" || l.kind === "partner" || l.crm_status === "open_deal",
      held_for_owner: h ? { why: h.why || null, candidates: h.cands } : null,
    };
  })
  .sort((a, b) => Number(b.create_next_step) - Number(a.create_next_step) || a.crm_name.localeCompare(b.crm_name));
const count = (f: (r: (typeof rows)[number]) => boolean) => rows.filter(f).length;
writeFileSync(
  JSON_OUT,
  `${JSON.stringify(
    {
      generated_at: new Date().toISOString(),
      mode: WRITE ? "after write" : "dry run (nothing linked yet)",
      note: "FlytForce companies tagged Secura (pod secura), un-gone, not contacts, still not linked to an account. CRM data: never put in an AI prompt.",
      totals: {
        unlinked: rows.length,
        customers: count((r) => r.is_customer),
        partners: count((r) => r.is_partner),
        open_deals: count((r) => r.is_open_deal),
        create_next_step: count((r) => r.create_next_step),
        held_for_owner: count((r) => r.held_for_owner !== null),
      },
      rows,
    },
    null,
    2,
  )}\n`,
);
console.log(`\nwrote ${LOG} and ${JSON_OUT} (${rows.length} unlinked)`);
process.exit(failed ? 1 : 0);
