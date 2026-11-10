// Read-only export for the Europe report artifact (owner decision 16: the report is built only from database queries).
// The Belgium export (report-be.mts) for every European country at once. SELECT only; writes one JSON file.
// Run: npx tsx --env-file=.env.local --import ./scripts/seed/real/register.mjs scripts/research/report-eu.mts <out.json>
import fs from "node:fs";
import { jobDb } from "@/modules/collectors/server/db";

const db = jobDb();
const EU = ["AD", "AL", "AT", "BA", "BE", "BG", "CH", "CY", "CZ", "DE", "DK", "EE", "ES", "FI", "FR", "GB", "GR", "HR", "HU", "IE", "IS", "IT", "LI", "LT", "LU", "LV", "MC", "MD", "ME", "MK", "MT", "NL", "NO", "PL", "PT", "RO", "RS", "SE", "SI", "SK", "SM", "TR", "UA", "VA", "XK"];
type Row = Record<string, unknown>;
type Q = (f: number, t: number) => PromiseLike<{ data: unknown[] | null; error: unknown }>;
const all = async (q: Q): Promise<Row[]> => {
  const out: Row[] = [];
  for (let f = 0; ; f += 1000) {
    const { data, error } = await q(f, f + 999);
    if (error) throw error;
    out.push(...((data ?? []) as Row[]));
    if ((data ?? []).length < 1000) break;
  }
  return out;
};
const inChunks = async (ids: string[], q: (ids: string[]) => Q, size = 150): Promise<Row[]> => {
  const out: Row[] = [];
  for (let i = 0; i < ids.length; i += size) out.push(...(await all(q(ids.slice(i, i + size)))));
  return out;
};
const count = async (table: string): Promise<number | null> => {
  const { count: n, error } = await db.from(table as "account").select("*", { count: "exact", head: true });
  return error ? null : (n ?? 0);
};

const accounts = await all((f, t) => db.from("v_dfr_account_profile").select("account_id, canonical_name, native_name, country_code, agency_type, region, domain, parent_account_id, stage, stage_event_date, stage_seen_date, stage_stale, dji_dock_proven, score, tier, claim_count, open_answers, crm_systems, research_status").in("country_code", EU).range(f, t));
const accIds = accounts.map((a) => String(a.account_id));

const claims = await inChunks(accIds, (ids) => (f, t) => db.from("claim").select("id, claim_type, confidence, confidence_override, status, stage, value, event_date, date_quote, subject_account_id, subject_person_id, disputed, created_at").in("subject_account_id", ids).range(f, t));
const evidence = await inChunks(claims.map((c) => String(c.id)), (ids) => (f, t) => db.from("claim_evidence").select("claim_id, source_item_id, quote, quote_translation, stance, captured_via").in("claim_id", ids).range(f, t));

const feeds = (await all((f, t) => db.from("v_feed_health").select("feed_id, name, kind, lane, language, country, source_url, enabled, pages_total, pages_with_facts, pages_noise, pages_unreadable, runs_month, last_run_at, last_run_status, account_id").range(f, t)))
  .filter((x) => EU.includes(String(x.country ?? "")) || /^research:[a-z]{2}:/.test(String(x.source_url ?? "")) || (x.account_id && accIds.includes(String(x.account_id))));

const register = await all((f, t) => db.from("register_record").select("id, kind, register, reference, title, party_name, amount, currency, lifecycle, notice_type, published_on, awarded_on, issued_on, deadline_at, supplier_names, dock_words, source_item_id, country").in("country", EU).range(f, t));
const tenders = await all((f, t) => db.from("v_tender_list").select("id, account_id, account_name, buyer_name, title, title_en, amount, lifecycle, published_on, awarded_on, supplier_names, dock_words, url, reference, country").in("country", EU).range(f, t));
const waivers = await all((f, t) => db.from("v_waiver_list").select("id, account_id, account_name, operator_name, title, issued_on, reference, url, country").in("country", EU).range(f, t));

const openAnswers = await inChunks(accIds, (ids) => (f, t) => db.from("research_answer").select("account_id, question").in("account_id", ids).eq("status", "proposed").range(f, t));
const employment = await inChunks(accIds, (ids) => (f, t) => db.from("employment").select("id, account_id, person_id, title, title_native, unit, seniority_level, end_date, last_verified_at").in("account_id", ids).range(f, t));
const people = await inChunks([...new Set(employment.map((e) => String(e.person_id)))], (ids) => (f, t) => db.from("person").select("id, full_name, native_name, country_code").in("id", ids).range(f, t));
const champions = await inChunks(accIds, (ids) => (f, t) => db.from("champion").select("id, person_id, agency_account_id, status, buying_role, champion_role, evidence_claim_id").in("agency_account_id", ids).range(f, t));

const series = await all((f, t) => db.from("event_series").select("id, name, event_type, usual_city, usual_country_code, website, cadence").range(f, t));
const editions = await all((f, t) => db.from("event_edition").select("id, series_id, edition_label, year, city, country_code, start_date, status, url").range(f, t));
const appearances = await all((f, t) => db.from("event_appearance").select("id, edition_id, person_id, role, topic, evidence_claim_id").range(f, t));
const presence = await all((f, t) => db.from("event_presence").select("id, edition_id, account_id, role, words, source_item_id").range(f, t));

// People named at events or as champions who have no job row here (names only, for the events and champions tables).
const knownPeople = new Set(people.map((p) => String(p.id)));
const extraPeople = await inChunks([...new Set([...appearances, ...champions].map((r) => String(r.person_id)))].filter((id) => !knownPeople.has(id)), (ids) => (f, t) => db.from("person").select("id, full_name, native_name, country_code").in("id", ids).range(f, t));
// Accounts with no country are outside every country list; counted so the report can say so.
const { count: noCountry } = await db.from("v_dfr_account_profile").select("account_id", { count: "exact", head: true }).is("country_code", null);
const mentions = await all((f, t) => db.from("mention").select("entity_kind, resolution").range(f, t));
const pending = await all((f, t) => db.from("v_pending_names").select("country, mentions, parked").range(f, t));
const crm = await all((f, t) => db.from("crm_link").select("account_id, crm_system, kind, crm_status").not("account_id", "is", null).range(f, t));

const itemIds = new Set<string>();
for (const r of [...evidence, ...register, ...presence]) if (r.source_item_id) itemIds.add(String(r.source_item_id));
const sources = await inChunks([...itemIds], (ids) => (f, t) => db.from("source_item").select("id, url, title, publish_date, fetched_at, tier, capture_kind, language, publisher").in("id", ids).range(f, t), 200);

// Pages saved per country by its research sources (feed hits), for the methodology counts.
const hitCounts: Record<string, { feeds: number; hits: number; empty: number }> = {};
for (const fd of feeds) {
  const cc = String(fd.country ?? String(fd.source_url ?? "").split(":")[1] ?? "").toUpperCase();
  const e = (hitCounts[cc] ??= { feeds: 0, hits: 0, empty: 0 });
  e.feeds++; e.hits += Number(fd.pages_total ?? 0); if (!Number(fd.pages_total ?? 0)) e.empty++;
}

const tableCounts: Record<string, number | null> = {};
for (const t of ["account_relationship", "champion", "warm_path", "community", "community_membership", "kundli_doc", "lead", "brief", "bid", "source_item", "mention"]) tableCounts[t] = await count(t);

const out = { exported_at: new Date().toISOString(), countries: EU, noCountry, accounts, claims, evidence, feeds, hitCounts, register, tenders, waivers, openAnswers, employment, people, extraPeople, mentions, champions, series, editions, appearances, presence, pending, crm, sources, tableCounts };
fs.writeFileSync(process.argv[2] ?? "report-eu.json", JSON.stringify(out));
console.log(Object.fromEntries(Object.entries(out).map(([k, v]) => [k, Array.isArray(v) ? v.length : typeof v === "object" ? "obj" : v])));
