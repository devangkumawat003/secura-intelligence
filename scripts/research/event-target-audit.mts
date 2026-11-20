/**
 * Read-only (owner, 20 Nov 2026: "verify if all this data exists for every event in our target events until the end of
 * 2027"). Target events = every series with an edition not cancelled that starts between today and 2027-12-31 (or has
 * only a year, 2026 or 2027). For each: the next edition in the window and the series' last past edition, with the
 * owner's fields (partners, Milestone / Genetec, accounts, Tier 1–2, drone / DFR / autonomy / docked-drone sessions,
 * website, call for speakers, synopsis, cadence) and data-quality flags.
 *   npx tsx --env-file=.env.local --import ./scripts/seed/real/register.mjs scripts/research/event-target-audit.mts <out.json>
 */
import fs from "node:fs";
import { jobDb } from "@/modules/collectors/server/db";

const [out = "event-target-audit.json"] = process.argv.slice(2);
const db = jobDb();
const today = new Date().toISOString().slice(0, 10);
const END = "2027-12-31";
type Res<T> = PromiseLike<{ data: T[] | null; error: { message: string } | null }>;
const page = async <T,>(label: string, q: (from: number, to: number) => Res<T>): Promise<T[]> => {
  const all: T[] = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await q(from, from + 999);
    if (error) throw new Error(`${label}: ${error.message}`);
    all.push(...(data ?? []));
    if ((data ?? []).length < 1000) break;
  }
  return all;
};

type Series = { id: string; name: string; website: string | null; cadence: string; cadence_basis: string | null; cadence_words: string | null; usual_country_code: string | null; usual_city: string | null; usual_month: number | null; closed_to_companies: boolean; created_at: string; aliases: string[] };
type Ed = { id: string; series_id: string; year: number | null; start_date: string | null; end_date: string | null; status: string; city: string | null; country_code: string | null; url: string | null; cfs_url: string | null; cfs_deadline: string | null; edition_label: string; created_by: string | null; created_at: string };
const series = await page<Series>("series", (f, t) => db.from("event_series").select("id, name, website, cadence, cadence_basis, cadence_words, usual_country_code, usual_city, usual_month, closed_to_companies, created_at, aliases").order("id").range(f, t));
const eds = await page<Ed>("eds", (f, t) => db.from("event_edition").select("id, series_id, year, start_date, end_date, status, city, country_code, url, cfs_url, cfs_deadline, edition_label, created_by, created_at").order("id").range(f, t));

const inWindow = (e: Ed) => e.status !== "cancelled" && (e.start_date ? e.start_date >= today && e.start_date <= END || (e.end_date ?? "") >= today && e.start_date <= END : (e.year === 2026 || e.year === 2027));
const over = (e: Ed) => (e.start_date ? (e.end_date ?? e.start_date) < today : (e.year ?? 9999) < Number(today.slice(0, 4)));
const sortKey = (e: Ed) => e.start_date ?? `${e.year ?? 0}-12-31`;
const bySeries = new Map<string, Ed[]>();
for (const e of eds) bySeries.set(e.series_id, [...(bySeries.get(e.series_id) ?? []), e]);
const windowIds = new Set(series.filter((s) => (bySeries.get(s.id) ?? []).some(inWindow)).map((s) => s.id));
// Owner, 20 Nov 2026 ("100 + strong recurring"): also every series with no edition in the window yet whose last edition
// is 2025 or later and that shows a strong signal at any edition: a priority partner (Milestone / Genetec), 3+ Tier 1–2
// accounts, a drone session, or 2+ editions with a partner or an account. Not closed to companies.
const edSeries = new Map(eds.map((e) => [e.id, e.series_id]));
const [allP, allA, allS] = await Promise.all([
  page<{ edition_id: string | null; is_priority: boolean | null }>("allP", (f, t) => db.from("v_event_partners").select("edition_id, is_priority").range(f, t)),
  page<{ edition_id: string | null; account_id: string | null; tier: number | null }>("allA", (f, t) => db.from("v_event_accounts").select("edition_id, account_id, tier").range(f, t)),
  page<{ edition_id: string }>("allS", (f, t) => db.from("event_session").select("edition_id").neq("review_status", "undone").order("id").range(f, t)),
]);
const sig = new Map<string, { mg: boolean; partners: number; accounts: Set<string>; t12: Set<string>; sessions: number }>();
const sg = (sid: string) => sig.get(sid) ?? sig.set(sid, { mg: false, partners: 0, accounts: new Set(), t12: new Set(), sessions: 0 }).get(sid)!;
for (const p of allP) { const s = p.edition_id && edSeries.get(p.edition_id); if (s) { sg(s).partners++; if (p.is_priority) sg(s).mg = true; } }
for (const a of allA) { const s = a.edition_id && edSeries.get(a.edition_id); if (s && a.account_id) { sg(s).accounts.add(a.account_id); if (a.tier === 1 || a.tier === 2) sg(s).t12.add(a.account_id); } }
for (const x of allS) { const s = edSeries.get(x.edition_id); if (s) sg(s).sessions++; }
const yearOf = (e: Ed) => e.year ?? (e.start_date ? Number(e.start_date.slice(0, 4)) : null);
const recurringIds = new Set(series.filter((s) => {
  if (windowIds.has(s.id) || s.closed_to_companies) return false;
  const l = (bySeries.get(s.id) ?? []).filter((e) => e.status !== "cancelled");
  const years = new Set(l.map(yearOf).filter((y): y is number => y !== null));
  if (Math.max(0, ...years) < 2025) return false;
  const g = sig.get(s.id);
  if (!g) return false;
  return g.mg || g.t12.size >= 3 || g.sessions > 0 || (years.size >= 2 && (g.partners > 0 || g.accounts.size > 0));
}).map((s) => s.id));
const target = series.filter((s) => windowIds.has(s.id) || recurringIds.has(s.id));

const want = new Set<string>();
const pickOf = new Map<string, { window: Ed[]; last: Ed | null }>();
for (const s of target) {
  const list = [...(bySeries.get(s.id) ?? [])].sort((a, b) => sortKey(a).localeCompare(sortKey(b)));
  // An undated edition of the current year is most likely over (it is late November); when a later edition is in the
  // window, that one is the next (Canasa East: 2026 undated, 28 Apr 2027 dated).
  const win0 = list.filter(inWindow);
  const thisYear = Number(today.slice(0, 4));
  const later = win0.filter((e) => !(!e.start_date && e.year === thisYear));
  const window = later.length ? [...later, ...win0.filter((e) => !later.includes(e))] : win0;
  const last = [...list].reverse().find((e) => over(e) && e.status !== "cancelled") ?? null;
  pickOf.set(s.id, { window, last });
  for (const e of [...window, ...(last ? [last] : [])]) want.add(e.id);
}
const edIds = [...want];
const starts = Array.from({ length: Math.ceil(edIds.length / 100) }, (_, k) => k * 100);
const by = async <T,>(label: string, q: (i: number) => (f: number, t: number) => Res<T>) => (await Promise.all(starts.map((i) => page<T>(label, q(i))))).flat();
const [partners, accounts, sess, figs, details, progs, syn] = await Promise.all([
  by<{ edition_id: string | null; partner_name: string | null; is_priority: boolean | null; review_status: string | null; role: string | null; via: string | null }>("partners", (i) => (f, t) => db.from("v_event_partners").select("edition_id, partner_name, is_priority, review_status, role, via").in("edition_id", edIds.slice(i, i + 100)).range(f, t)),
  by<{ edition_id: string | null; account_id: string | null; account_name: string | null; tier: number | null; pending: boolean | null; role: string | null }>("accounts", (i) => (f, t) => db.from("v_event_accounts").select("edition_id, account_id, account_name, tier, pending, role").in("edition_id", edIds.slice(i, i + 100)).range(f, t)),
  by<{ id: string; edition_id: string; title: string; topics: string[] }>("sessions", (i) => (f, t) => db.from("event_session").select("id, edition_id, title, topics").in("edition_id", edIds.slice(i, i + 100)).neq("review_status", "undone").order("id").range(f, t)),
  by<{ edition_id: string | null; metric: string | null; value: number | null; basis: string | null; pending: boolean | null }>("figs", (i) => (f, t) => db.from("v_edition_size").select("edition_id, metric, value, basis, pending").in("edition_id", edIds.slice(i, i + 100)).range(f, t)),
  by<{ edition_id: string | null; field: string | null; value: string | null; pending: boolean | null }>("details", (i) => (f, t) => db.from("v_edition_details").select("edition_id, field, value, pending").in("edition_id", edIds.slice(i, i + 100)).range(f, t)),
  by<{ edition_id: string; published: boolean; drone_sessions: number | null }>("programme", (i) => (f, t) => db.from("event_agenda_check").select("edition_id, published, drone_sessions").in("edition_id", edIds.slice(i, i + 100)).order("edition_id").range(f, t)),
  by<{ edition_id: string; text: string | null; built_at: string }>("synopsis", (i) => (f, t) => db.from("event_synopsis").select("edition_id, text, built_at").in("edition_id", edIds.slice(i, i + 100)).order("edition_id").range(f, t)),
]);
const group = <T,>(xs: T[], k: (x: T) => string | null) => { const m = new Map<string, T[]>(); for (const x of xs) { const key = k(x); if (key) m.set(key, [...(m.get(key) ?? []), x]); } return m; };
const progBy = new Map(progs.map((x) => [x.edition_id, x]));
const pBy = group(partners, (x) => x.edition_id), aBy = group(accounts, (x) => x.edition_id), sBy = group(sess, (x) => x.edition_id), fBy = group(figs, (x) => x.edition_id), dBy = group(details, (x) => x.edition_id), synBy = group(syn, (x) => x.edition_id);

const LISTING = /(10times|eventseye|allevents|conferenceindex|eventbrite|expodatabase|tradefairdates|nferias|auma\.de|clocate|eventfinder|meetup|facebook\.com|linkedin\.com|lu\.ma|tradeshow|expopromoter|conference-service|waset|internationalconferencealerts|feiras|messen\.de|m-e-g|expo-guide|globaltradeshow)/i;
const TEST = /(test|mzzk|e2e|zz\b|lorem|dummy|sample)/i;
const norm = (s: string) => s.normalize("NFKD").replace(/\p{M}/gu, "").toLowerCase().replace(/\b(19|20)\d\d\b/g, "").replace(/[^a-z0-9]+/g, " ").trim();
const nameCount = group(target, (s) => norm(s.name));

const edView = (e: Ed | null) => {
  if (!e) return null;
  const ps = pBy.get(e.id) ?? [];
  const as = aBy.get(e.id) ?? [];
  const ss = sBy.get(e.id) ?? [];
  const accIds = new Map<string, { name: string; tier: number | null; pending: boolean }>();
  for (const a of as) if (a.account_id) { const prev = accIds.get(a.account_id); accIds.set(a.account_id, { name: a.account_name ?? "", tier: a.tier, pending: (prev?.pending ?? true) && !!a.pending }); }
  const partnerNames = [...new Set(ps.map((p) => p.partner_name ?? "").filter(Boolean))];
  const topics = (t: string) => ss.filter((s) => s.topics.includes(t)).length;
  const det = dBy.get(e.id) ?? [];
  return {
    id: e.id, label: e.edition_label, year: e.year, start: e.start_date, end: e.end_date, status: e.status, city: e.city, url: e.url,
    website: det.find((d) => d.field === "website")?.value ?? null,
    cfs: e.cfs_url ?? det.find((d) => d.field === "cfs_url")?.value ?? null,
    cfsDeadline: e.cfs_deadline ?? det.find((d) => d.field === "cfs_deadline")?.value ?? null,
    partners: partnerNames, priorityPartners: [...new Set(ps.filter((p) => p.is_priority).map((p) => p.partner_name ?? ""))],
    partnersPending: ps.filter((p) => p.review_status === "pending").length,
    accounts: accIds.size, tier12: [...accIds.values()].filter((a) => a.tier === 1 || a.tier === 2).map((a) => a.name),
    accountsPendingOnly: [...accIds.values()].filter((a) => a.pending).length,
    sessions: ss.length, sessionTitles: ss.map((s) => s.title).slice(0, 8),
    topics: { drones: topics("drones"), dfr: topics("dfr"), drone_autonomy: topics("drone_autonomy"), docked_drones: topics("docked_drones"), public_safety_drones: topics("public_safety_drones"), security_drones: topics("security_drones"), counter_drone: topics("counter_drone") },
    figures: (fBy.get(e.id) ?? []).map((f) => `${f.metric}:${f.value}${f.basis ? `(${f.basis})` : ""}${f.pending ? "*" : ""}`),
    synopsis: synBy.get(e.id)?.[0]?.text ?? null,
    programme: ss.length ? "sessions" : !progBy.get(e.id) ? "not_checked" : progBy.get(e.id)!.published ? "none_on_programme" : "not_published", // the map lookup above is non-null

    noSource: !e.url && !e.created_by,
  };
};

// English names (S-local-70 cache) and the app's event priority rule (rule_version 'event_priority', rules/priority.ts):
// computed on the next edition when it has attendance data, else on the last edition (owner's report, 20 Nov 2026).
(globalThis as { __SEED_CLIENT__?: unknown }).__SEED_CLIENT__ = db;
const { getEnglish } = await import("@/modules/extraction/server");
const { eventPriority, eventPriorityParamsSchema, DEFAULT_EVENT_PRIORITY_PARAMS } = await import("@/modules/events/rules/priority");
const english = await getEnglish(target.map((s) => s.name), db as never);
const { loadRuleParams } = await import("@/shared/rule-params");
const prioParams = (await loadRuleParams(db as never, "event_priority", eventPriorityParamsSchema, { defaults: DEFAULT_EVENT_PRIORITY_PARAMS, missing: "throw" })).params;
const tcRows = await page<{ account_id: string; account: { country_code: string | null } | null }>("target countries", (f, t) => db.from("account_dfr_profile").select("account_id, account:account_id(country_code)").in("tier", [1, 2]).order("account_id").range(f, t) as never);
const targetCc = new Set(tcRows.map((r) => r.account?.country_code).filter((c): c is string => !!c));
const rows = target.map((s) => {
  const { window, last } = pickOf.get(s.id)!;
  const all = [...(bySeries.get(s.id) ?? [])].filter((e) => e.status !== "cancelled").sort((a, b) => sortKey(a).localeCompare(sortKey(b)));
  const years = [...new Set(all.map((e) => e.year ?? (e.start_date ? Number(e.start_date.slice(0, 4)) : null)).filter((y): y is number => y !== null))].sort();
  const gaps = years.slice(1).map((y, i) => y - years[i]!);
  const cadenceFromYears = years.length < 2 ? "unknown" : gaps.every((g) => g === 1) ? "annual" : gaps.every((g) => g === 2) ? "biennial" : "irregular";
  const flags: string[] = [];
  const nv = edView(window[0] ?? null), lv = edView(last);
  const website = s.website ?? nv?.website ?? lv?.website ?? null;
  if (!website) flags.push("no_website");
  else if (LISTING.test(website)) flags.push("website_is_listing_site");
  if (!s.cadence_basis) flags.push("cadence_unproven");
  else if (cadenceFromYears !== s.cadence) flags.push(`cadence_mismatch(${s.cadence} vs ${cadenceFromYears})`);
  if ((nameCount.get(norm(s.name))?.length ?? 0) > 1) flags.push("possible_duplicate_series");
  if (TEST.test(s.name)) flags.push("looks_like_test_data");
  if (s.closed_to_companies) flags.push("closed_to_companies");
  const yearDup = group(all, (e) => String(e.year ?? e.start_date?.slice(0, 4) ?? "")); for (const [y, l] of yearDup) if (l.length > 1 && y) flags.push(`two_editions_${y}`);
  for (const e of all) {
    if (e.start_date && e.year && Number(e.start_date.slice(0, 4)) !== e.year) flags.push(`year_mismatch_${e.id.slice(0, 8)}`);
    if (e.start_date && e.end_date && e.end_date < e.start_date) flags.push(`end_before_start_${e.id.slice(0, 8)}`);
    if (over(e) && (e.status === "expected" || e.status === "confirmed") && e.start_date) flags.push(`past_but_${e.status}_${e.year}`);
  }
  const next = window[0] ?? null;
  if (!next) flags.push("next_edition_not_in_app");
  if (next && !next.start_date) flags.push("next_undated");
  if (next && next.status === "expected") flags.push("next_only_expected");
  const attendeesOf = (v: ReturnType<typeof edView>) => { const f = v?.figures.find((x) => x.startsWith("attendees:")); return f ? Number(f.split(":")[1]!.replace(/\(.*$/, "").replace("*", "")) : null; };
  const has = (v: ReturnType<typeof edView>) => !!v && (v.partners.length > 0 || v.accounts > 0);
  const basisEd = has(nv) ? nv : lv;
  const cc = next?.country_code ?? s.usual_country_code ?? null;
  const prio = basisEd
    ? eventPriority({ segments: [], priorityPartners: basisEd.priorityPartners.length, otherPartners: basisEd.partners.length - basisEd.priorityPartners.length, accounts: basisEd.tier12.length, attendees: attendeesOf(nv) ?? attendeesOf(lv), inTargetCountry: !!cc && targetCc.has(cc) }, prioParams)
    : { priority: "low" as const, reason: "nothing_found" as const };
  return { english: english.get(s.name) ?? null, priority: prio.priority, priorityReason: prio.reason, priorityBasis: basisEd === nv && nv ? "next" : basisEd ? "last" : null, inTargetCountry: !!cc && targetCc.has(cc), cadenceBasis: s.cadence_basis, cadenceWords: s.cadence_words, id: s.id, group: windowIds.has(s.id) ? "window" : "recurring", name: s.name, country: next?.country_code ?? s.usual_country_code, website, cadence: s.cadence, cadenceFromYears, years, flags, next: nv, more: window.slice(1).map((e) => ({ id: e.id, year: e.year, start: e.start_date, status: e.status })), last: lv };
});
fs.writeFileSync(out, JSON.stringify({ today, end: END, series: rows.length, rows }, null, 1));

const n = rows.length;
const pct = (k: number) => `${k} / ${n} (${Math.round((100 * k) / n)}%)`;
const c = (f: (r: (typeof rows)[number]) => boolean) => pct(rows.filter(f).length);
const any = (r: (typeof rows)[number], f: (e: NonNullable<ReturnType<typeof edView>>) => boolean) => [r.next, r.last].some((e) => !!e && f(e));
console.log(`Target series: ${n} (edition ${today} … ${END} in the app: ${windowIds.size}; strong recurring without one: ${recurringIds.size})`);
console.log("Next edition dated:", c((r) => !!r.next?.start));
console.log("Next edition confirmed (not only expected):", c((r) => r.next?.status === "confirmed"));
console.log("Last edition in app:", c((r) => !!r.last));
console.log("Partners at next:", c((r) => !!r.next?.partners.length), " at last:", c((r) => !!r.last?.partners.length), " either:", c((r) => any(r, (e) => e.partners.length > 0)));
console.log("Milestone/Genetec next:", c((r) => !!r.next?.priorityPartners.length), " last:", c((r) => !!r.last?.priorityPartners.length));
console.log("Accounts next:", c((r) => !!r.next?.accounts), " last:", c((r) => !!r.last?.accounts), " either:", c((r) => any(r, (e) => e.accounts > 0)));
console.log("Tier 1–2 next:", c((r) => !!r.next?.tier12.length), " last:", c((r) => !!r.last?.tier12.length), " either:", c((r) => any(r, (e) => e.tier12.length > 0)));
console.log("Drone sessions (next or last):", c((r) => any(r, (e) => e.sessions > 0)));
for (const t of ["drones", "dfr", "drone_autonomy", "docked_drones"] as const) console.log(`  topic ${t}:`, c((r) => any(r, (e) => e.topics[t] > 0)));
console.log("Website:", c((r) => !!r.website), " listing site:", c((r) => r.flags.includes("website_is_listing_site")));
console.log("Call for speakers page (next):", c((r) => !!r.next?.cfs));
console.log("Synopsis (next):", c((r) => !!r.next?.synopsis));
console.log("Cadence proven (S-local-108):", c((r) => !!r.cadenceBasis), " edition years only:", c((r) => !r.cadenceBasis && r.years.length >= 2), " mismatch with years:", c((r) => r.flags.some((f) => f.startsWith("cadence_mismatch"))));
console.log("Programme next: sessions", c((r) => r.next?.programme === "sessions"), " none on programme", c((r) => r.next?.programme === "none_on_programme"), " not published", c((r) => r.next?.programme === "not_published"), " not checked", c((r) => !r.next || r.next.programme === "not_checked"));
console.log("Programme last: sessions", c((r) => r.last?.programme === "sessions"), " none on programme", c((r) => r.last?.programme === "none_on_programme"), " not published", c((r) => r.last?.programme === "not_published"), " not checked", c((r) => !r.last || r.last.programme === "not_checked"));
const flagCount = new Map<string, number>();
for (const r of rows) for (const f of r.flags) { const k = f.replace(/_[0-9a-f]{8}$/, "").replace(/_\d{4}$/, "").replace(/\(.*\)/, ""); flagCount.set(k, (flagCount.get(k) ?? 0) + 1); }
console.log("Priority:", ["high", "medium", "low"].map((p) => `${p} ${rows.filter((r) => r.priority === p).length}`).join(", "));
console.log("Flags:", [...flagCount].sort((a, b) => b[1] - a[1]).map(([k, v]) => `${k}=${v}`).join(", "));
console.log("By country:", [...group(rows, (r) => r.country ?? "none")].map(([k, v]) => `${k}:${v.length}`).sort().join(" "));
