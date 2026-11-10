// Read-only export for the Belgium report artifact (owner decision 16: the report is built only from database queries).
// SELECT only. Writes one JSON file with every Belgian row the report needs; the page is rendered from that file.
// Run: npx tsx --env-file=.env.local --import ./scripts/seed/real/register.mjs scripts/research/report-be.mts <out.json>
import fs from "node:fs";
import { jobDb } from "@/modules/collectors/server/db";

const db = jobDb();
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
const inChunks = async (ids: string[], q: (ids: string[]) => Q): Promise<Row[]> => {
  const out: Row[] = [];
  for (let i = 0; i < ids.length; i += 150) out.push(...(await all(q(ids.slice(i, i + 150)))));
  return out;
};
const count = async (table: string): Promise<number | null> => {
  // Tables in the generated types only; unknown names come back as null.
  const { count: n, error } = await db.from(table as "account").select("*", { count: "exact", head: true });
  return error ? null : (n ?? 0);
};

const accounts = await all((f, t) => db.from("v_dfr_account_profile").select("account_id, canonical_name, native_name, agency_type, region, domain, stage, stage_event_date, stage_seen_date, stage_stale, dji_dock_proven, score, tier, claim_count, open_answers, crm_systems, research_status").eq("country_code", "BE").range(f, t));
const accIds = accounts.map((a) => String(a.account_id));

const claims = await inChunks(accIds, (ids) => (f, t) => db.from("claim").select("id, claim_type, confidence, confidence_override, status, stage, value, event_date, date_quote, subject_account_id, subject_person_id, disputed, created_at").in("subject_account_id", ids).range(f, t));
const evidence = await inChunks(claims.map((c) => String(c.id)), (ids) => (f, t) => db.from("claim_evidence").select("claim_id, source_item_id, quote, quote_translation, stance, captured_via").in("claim_id", ids).range(f, t));

const feeds = await all((f, t) => db.from("v_feed_health").select("feed_id, name, kind, lane, language, country, source_url, enabled, pages_total, pages_with_facts, pages_noise, pages_unreadable, runs_month, cost_month_usd, last_run_at, last_run_status, account_id").range(f, t));
const beFeeds = feeds.filter((x) => x.country === "BE" || String(x.source_url ?? "").startsWith("research:be:") || (x.account_id && accIds.includes(String(x.account_id))));
const hits = await inChunks(beFeeds.map((x) => String(x.feed_id)), (ids) => (f, t) => db.from("feed_hit").select("feed_id, source_item_id, account_hint_id").in("feed_id", ids).range(f, t));

const register = await all((f, t) => db.from("register_record").select("id, kind, register, reference, title, party_name, amount, currency, lifecycle, notice_type, published_on, awarded_on, issued_on, deadline_at, supplier_names, dock_words, source_item_id, cpv_codes").eq("country", "BE").range(f, t));
const tenders = await all((f, t) => db.from("v_tender_list").select("id, account_id, account_name, buyer_name, title, title_en, amount, lifecycle, published_on, awarded_on, supplier_names, dock_words, url, reference").eq("country", "BE").range(f, t));
const waivers = await all((f, t) => db.from("v_waiver_list").select("id, account_id, account_name, operator_name, title, issued_on, reference, url, waiver_sections").eq("country", "BE").range(f, t));

const answers = await inChunks(accIds, (ids) => (f, t) => db.from("research_answer").select("id, question, field, value, words, words_en, status, account_id, source_item_id, mention_id").in("account_id", ids).range(f, t));
const parkedVendorAnswers = await all((f, t) => db.from("research_answer").select("id, field, value, words, status, account_id, source_item_id").is("account_id", null).eq("field", "vendor").range(f, t));

const employment = await inChunks(accIds, (ids) => (f, t) => db.from("employment").select("id, account_id, person_id, title, title_native, unit, seniority_level, end_date, last_verified_at").in("account_id", ids).range(f, t));
const people = await inChunks([...new Set(employment.map((e) => String(e.person_id)))], (ids) => (f, t) => db.from("person").select("id, full_name, native_name, country_code").in("id", ids).range(f, t));

const series = await all((f, t) => db.from("event_series").select("id, name, event_type, usual_city, usual_country_code, website, cadence").range(f, t));
const editions = await all((f, t) => db.from("event_edition").select("id, series_id, edition_label, year, city, country_code, start_date, status, url").range(f, t));
const appearances = await all((f, t) => db.from("event_appearance").select("id, edition_id, person_id, role, topic, evidence_claim_id").range(f, t));
const presence = await all((f, t) => db.from("event_presence").select("id, edition_id, account_id, role, words, source_item_id").range(f, t));
const eventPeople = await inChunks([...new Set(appearances.map((a) => String(a.person_id)))], (ids) => (f, t) => db.from("person").select("id, full_name").in("id", ids).range(f, t));

const timeline = await inChunks(accIds, (ids) => (f, t) => db.from("v_account_timeline").select("account_id, kind, status, origin, occurred_at").in("account_id", ids).range(f, t));
const mentions = await all((f, t) => db.from("mention").select("entity_kind, resolution").range(f, t));
const crm = await all((f, t) => db.from("crm_link").select("account_id, crm_system, kind, crm_status").not("account_id", "is", null).range(f, t));

const itemIds = new Set<string>();
for (const r of [...hits, ...evidence, ...register, ...answers, ...presence]) if (r.source_item_id) itemIds.add(String(r.source_item_id));
const sources = await all((f, t) => db.from("source_item").select("id, url, title, publish_date, fetched_at, tier, capture_kind, language, publisher").range(f, t));

const tableCounts: Record<string, number | null> = {};
for (const t of ["account_relationship", "champion", "warm_path", "community", "community_membership", "kundli_doc", "lead", "brief", "person_email", "bid", "page_triage", "ai_run", "source_item_translation"]) tableCounts[t] = await count(t);

const out = { exported_at: new Date().toISOString(), accounts, claims, evidence, feeds: beFeeds, hits, register, tenders, waivers, answers, parkedVendorAnswers, employment, people, series, editions, appearances, presence, eventPeople, timeline, mentions, crm, sources, beItemIds: [...itemIds], tableCounts };
fs.writeFileSync(process.argv[2] ?? "report-be.json", JSON.stringify(out));
console.log(Object.fromEntries(Object.entries(out).map(([k, v]) => [k, Array.isArray(v) ? v.length : typeof v === "object" ? "obj" : v])));
