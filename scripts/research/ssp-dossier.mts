/**
 * SSP account dossier (23 Nov 2026): one HTML research dossier of every SSP account, built from
 *   1. the database (account, hierarchy, facts with quotes, contacts, events, CRM, AI suggestions), read only;
 *   2. the web research in docs/research/private-security/dossier-2026-11-23/out/batch-*.json (brief: _brief.md);
 *   3. the LinkedIn pass in Claude in Chrome (out/linkedin.json);
 *   4. the hand-written key findings (findings.json), checked against the data before publishing.
 * Groups list their child accounts underneath (account hierarchy); each account opens to its full record.
 *   npx tsx --env-file=.env.local scripts/research/ssp-dossier.mts <out.html>
 */
import { existsSync, readFileSync, readdirSync, writeFileSync } from "node:fs";
import { createClient } from "@supabase/supabase-js";
import { AGENCY_TYPE_LABELS } from "../../src/modules/accounts/ui/labels";
import { COMPANY_PROFILE_WORDS as W } from "../../src/shared/ui/words";

type R = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any
const DIR = "docs/research/private-security/dossier-2026-11-23";
const OUT = process.argv[2];
if (!OUT) throw new Error("usage: <out.html>");
const s = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, { auth: { persistSession: false } });

async function all(table: string, build: (q: any) => any, select = "*"): Promise<R[]> { // eslint-disable-line @typescript-eslint/no-explicit-any
  const out: R[] = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await build(s.from(table).select(select)).range(from, from + 999);
    if (error) throw new Error(`${table}: ${error.message}`);
    out.push(...data);
    if (data.length < 1000) return out;
  }
}
async function byIds(table: string, col: string, ids: string[], select = "*"): Promise<R[]> {
  const out: R[] = [];
  const u = [...new Set(ids.filter(Boolean))];
  for (let i = 0; i < u.length; i += 100) out.push(...(await all(table, (q) => q.in(col, u.slice(i, i + 100)), select)));
  return out;
}
function group(rows: R[], k: string): Map<string, R[]> {
  const m = new Map<string, R[]>();
  for (const r of rows) {
    const a = m.get(r[k]);
    if (a) a.push(r);
    else m.set(r[k], [r]);
  }
  return m;
}
const readJson = (f: string) => (existsSync(f) ? JSON.parse(readFileSync(f, "utf8")) : null);

// ---- database
const accounts = await all("v_dfr_account_profile", (q) => q.eq("segment", "ssp").order("country_code").order("canonical_name"));
const ids = accounts.map((a) => a.account_id as string);
const idSet = new Set(ids);
const extraParents = await byIds("account", "id", accounts.map((a) => a.parent_account_id).filter((p) => p && !idSet.has(p)), "id, canonical_name");
const nameById = new Map<string, string>([...accounts.map((a) => [a.account_id, a.canonical_name] as [string, string]), ...extraParents.map((a) => [a.id, a.canonical_name] as [string, string])]);
const aliases = await byIds("account_alias", "account_id", ids);
const claims = await byIds("claim", "subject_account_id", ids);
const evidence = await byIds("claim_evidence", "claim_id", claims.map((c) => c.id));
const contacts = await byIds("v_contact_list", "account_id", ids);
const people = await byIds("person", "id", contacts.map((c) => c.person_id), "id, linkedin_url");
const personById = new Map(people.map((p) => [p.id, p]));
const presence = await byIds("event_presence", "account_id", ids);
const editions = await byIds("event_edition", "id", presence.map((p) => p.edition_id), "id, series_id, edition_label, start_date, city, country_code");
const editionById = new Map(editions.map((e) => [e.id, e]));
const series = await byIds("event_series", "id", editions.map((e) => e.series_id), "id, name");
const seriesById = new Map(series.map((x) => [x.id, x]));
const competitors = await byIds("v_ssp_competitors", "account_id", ids);
const crm = await byIds("crm_link", "account_id", ids, "account_id, crm_system, crm_name, crm_status, kind, account_manager, gone_at");
const answers = await byIds("research_answer", "account_id", ids);
const items = await byIds("source_item", "id", [...evidence.map((e) => e.source_item_id), ...answers.map((a) => a.source_item_id), ...presence.map((p) => p.source_item_id)], "id, url, title, publisher, publish_date, fetched_at, tier");
const itemById = new Map(items.map((i) => [i.id, i]));
const aliasBy = group(aliases, "account_id"), claimBy = group(claims, "subject_account_id"), evBy = group(evidence, "claim_id");
const contactBy = group(contacts, "account_id"), presBy = group(presence, "account_id"), compBy = group(competitors, "account_id");
const crmBy = group(crm.filter((c) => !c.gone_at), "account_id"), ansBy = group(answers, "account_id");
const childrenBy = group(accounts.filter((a) => a.parent_account_id && idSet.has(a.parent_account_id)), "parent_account_id");

// ---- research files
const research = new Map<string, R>();
for (const f of readdirSync(`${DIR}/out`).filter((f) => f.startsWith("batch-")).sort()) for (const r of readJson(`${DIR}/out/${f}`) ?? []) research.set(r.account_id, r);
const linkedinPass = new Map<string, R>(((readJson(`${DIR}/out/linkedin.json`) ?? []) as R[]).map((r) => [r.account_id, r]));
const findings: R[] = readJson(`${DIR}/findings.json`) ?? [];
const browserNotes: R[] = readJson(`${DIR}/out/browser-pass.json`) ?? [];
const browserBy = group(browserNotes, "account_id");

// ---- English only (owner, 23 Nov 2026). Every shown string passes en(): a translation from the research files, the app's
// translation cache or translations.json replaces it; anything still foreign is collected (--collect) for translation.
// The original words stay in the research files and the database as the proof.
const COLLECT = process.argv.includes("--collect");
const TR: Record<string, string> = readJson(`${DIR}/translations.json`) ?? {};
const foreign = new Set<string>();
const FOREIGN_WORDS = new Set("de het een en van niet voor met op zijn wordt worden onze uw bij naar ook door deze dat als uit aan om tot wij jullie heeft hebben kunnen wordt beveiliging bedrijf le la les des une et pour avec dans sur est sont du au aux nous votre vos notre der die das und für mit von ist auf den dem nicht eine zur zum wir sie unsere el los las del para con por una que se su sus nuestro il gli della con per sono che och att som för på är av til og ikke er et af ved fra beveiligingsbedrijf bewaking beveiligingsdiensten toezicht onderhoud levering opdracht diensten sicherheit sécurité seguridad sicurezza".split(" "));
const EN_WORDS = new Set("the and of to in for with is are on our we by from at as it this that be an or was has have its their".split(" "));
function isForeign(t: string): boolean {
  if (/[぀-ヿ一-鿿가-힯Ѐ-ӿ؀-ۿ]/.test(t)) return true;
  const words = t.toLowerCase().match(/[a-zà-ÿ]+/g) ?? [];
  if (words.length < 2) return false;
  let f = 0, e = 0;
  for (const w of words) { if (EN_WORDS.has(w)) e++; else if (FOREIGN_WORDS.has(w)) f++; }
  return f >= 2 && f > e;
}
function en(t: unknown, given?: unknown): string {
  const str = String(t ?? "").trim();
  if (!str) return "";
  if (TR[str]) return TR[str]!;
  const g = String(given ?? "").trim();
  if (g && g !== str && !isForeign(g)) return g;
  if (isForeign(str)) foreign.add(str);
  return str;
}
const wasTranslated = (t: unknown, given?: unknown) => { const str = String(t ?? "").trim(); return !!str && en(str, given) !== str; };

// ---- words (the app's own where they exist; no dashes in reader text)
const escRaw = (v: unknown) => String(v ?? "").replace(/[&<>"']/g, (c) => ({ "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#39;" })[c]!);
// every shown string passes the English layer, except web addresses (owner: no foreign language anywhere on the page)
const esc = (v: unknown) => escRaw(typeof v === "string" && v.length > 3 && !/^(https?:|mailto:|secura:)/.test(v) && !/^[0-9a-f-]{36}$/.test(v) ? en(v) : v);
const CONF: Record<string, string> = { verified: "Verified", likely: "Likely", single_weak_source: "Single weak source", sources_disagree: "Sources disagree" };
const STATUS: Record<string, string> = { champion: "Champion", decision_maker: "Decision maker", drone_advocate: "Drone advocate", not_relevant: "Not relevant" };
const STAGE: Record<string, string> = { intent: "Intent", pilot: "Pilot", procurement: "Procurement", deployed: "Deployed", expanded: "Expanded", ended: "Ended" };
const ROLE: Record<string, string> = { operates: "Operates", sells: "Sells", resells: "Resells", trial: "Trial", writes_about: "Writes about" };
const KIND: Record<string, string> = { drones: "Drones", docked_drones: "Docked drones", autonomous_drones: "Autonomous drones", counter_drone: "Counter-drone", ground_robots: "Ground robots" };
const BASIS: Record<string, string> = { filing: "filed accounts", annual_report: "annual report", ranking: "industry ranking, company-supplied", press: "press" };
const NF = `<span class="nf">Not found yet</span>`;
const COUNTRY = new Intl.DisplayNames(["en"], { type: "region" });
const country = (cc?: string | null) => { if (!cc) return "Not set"; try { return COUNTRY.of(cc) ?? cc; } catch { return cc; } };
const human = (v?: string | null) => (v ? v.replace(/_/g, " ").replace(/^./, (c) => c.toUpperCase()) : "");
const day = (d?: string | null) => (d ? String(d).slice(0, 10) : "");
const host = (u: string) => { try { return new URL(u).hostname.replace(/^www\./, ""); } catch { return u; } };
const link = (u?: string | null, text?: string | null) => (u && /^https?:/.test(u) ? `<a href="${escRaw(u)}" target="_blank" rel="noopener">${esc(text || host(u))}</a>` : esc(text && !text.startsWith("secura://") ? text : u?.startsWith("secura://") ? "Pasted text" : text || u || ""));
const money = (amount: number, currency = "EUR") => new Intl.NumberFormat("en", { style: "currency", currency: currency || "EUR", notation: "compact", maximumFractionDigits: 1 }).format(amount);
const quote = (q?: string, given?: string) => (q ? `<q>${esc(en(q, given))}</q>${wasTranslated(q, given) ? `<div class="trn">Translated to English</div>` : ""}` : "");
const dbSrc = (id?: string | null) => { const i = id ? itemById.get(id) : undefined; return i ? `${link(i.url, i.title ? en(i.title) : i.url.startsWith("secura://") ? "Pasted text" : i.url)}<span class="meta">${esc([i.publisher, i.publish_date ? `published ${day(i.publish_date)}` : `saved ${day(i.fetched_at)}`].filter(Boolean).join(" · "))}</span>` : ""; };
const webSrc = (u?: string, date?: string) => (u ? `${link(u)}${date && date !== "no date on page" ? `<span class="meta">${esc(date)}</span>` : ""}` : "");
const table = (head: string[], rows: string[][], none = "None found") => rows.length
  ? `<div class="tw"><table><thead><tr>${head.map((h) => `<th>${h}</th>`).join("")}</tr></thead><tbody>${rows.map((r) => `<tr>${r.map((c) => `<td>${c}</td>`).join("")}</tr>`).join("")}</tbody></table></div>`
  : `<p class="nf">${none}</p>`;
const dl = (pairs: [string, string | null | undefined][]) => `<dl>${pairs.filter(([, v]) => v).map(([k, v]) => `<dt>${k}</dt><dd>${v}</dd>`).join("")}</dl>`;
const sec = (title: string, body: string, n?: number) => `<section><h4>${title}${n !== undefined ? ` <span class="n">${n}</span>` : ""}</h4>${body}</section>`;

// ---- per account facts used by the lists and filters
type Info = { a: R; r: R | undefined; revenue: R | null; revenues: R[]; docks: R[]; dji: boolean; drones: R[]; partners: R[]; flyt: boolean; linkedin: string | null; level: string };
const info = new Map<string, Info>();
for (const a of accounts) {
  const id = a.account_id as string;
  const r = research.get(id);
  const dbRev = (claimBy.get(id) ?? ([] as R[])).filter((c) => c.claim_type === "company_revenue" && c.status !== "rejected").map((c) => ({ ...c.value, source: "db", quote: evBy.get(c.id)?.[0]?.quote, item: evBy.get(c.id)?.[0]?.source_item_id }));
  const br = browserBy.get(id) ?? ([] as R[]);
  const webRev = [...(r?.revenue ?? []), ...br.filter((x) => x.revenue?.amount || (x.kind === "revenue" && x.amount)).map((x) => ({ ...(x.revenue ?? x), quote: x.quote, source_url: x.url, note: x.revenue?.note ?? x.quote_note ?? "" }))].filter((x: R) => x.amount).map((x: R) => ({ ...x, source: "web" }));
  const revenues = [...webRev, ...dbRev].sort((x, y) => (y.fiscal_year ?? 0) - (x.fiscal_year ?? 0) || (x.scope === "company" ? -1 : 1));
  const docks = [...((r?.docks ?? []) as R[]), ...br.filter((x) => x.kind === "docks").map((x) => ({ maker: x.maker || "Unknown", model: x.model, role: x.role ?? "", client_or_site: x.client_or_site, status_words: x.found, quote: x.quote, quote_en: x.quote_en, source_url: x.url, page_date: x.page_date }))];
  const dbSvc = new Set((claimBy.get(id) ?? ([] as R[])).filter((c) => c.claim_type === "service_offered").map((c) => c.value?.service));
  const dji = r?.dji_dock === "yes" || docks.some((d) => /dji/i.test(d.maker ?? ""));
  const li = linkedinPass.get(id);
  const drones = [...((r?.drone_operations ?? []) as R[]), ...br.filter((x) => ["drones", "counter_drone", "autonomous_drones"].includes(x.kind)).map((x) => ({ kind: x.kind, role: "", summary: x.found, maker: x.maker, model: x.model, client_or_site: x.client_or_site, quote: x.quote, quote_en: x.quote_en, source_url: x.url, page_date: x.page_date }))];
  const partnersAll = [...((r?.partners ?? []) as R[]), ...br.filter((x) => x.kind === "partner" || (x.partner && x.kind !== "nothing")).map((x) => ({ partner: x.partner, relation: x.found, quote: x.quote, source_url: x.url, page_date: x.page_date }))];
  const linkedin = (li?.linkedin?.match !== "none" && li?.linkedin?.url) || r?.linkedin?.url || br.find((x) => typeof x.linkedin === "string" && /linkedin\.com\/company\//.test(x.linkedin))?.linkedin || null;
  const realDrones = drones.filter((d) => d.role !== "writes_about");
  const posts = (li?.drone_posts ?? []).length;
  const level = dji ? "dji" : docks.some((d) => d.role !== "writes_about") || dbSvc.has("docked_drones") ? "dock" : realDrones.length || posts || dbSvc.has("drones") || dbSvc.has("autonomous_drones") ? "drone" : drones.length ? "mention" : "none";
  info.set(id, { a, r, revenue: revenues[0] ?? null, revenues, docks, dji, drones, partners: partnersAll.filter((p) => p.partner), flyt: !!r?.uses_flytbase, linkedin, level });
}
const LEVEL: Record<string, string> = { dji: "DJI Dock", dock: "Dock, other or maker not named", drone: "Drones, no dock found", mention: "Writes about drones only", none: "No drone evidence found" };

// ---- one account card
function card(id: string, nested = false): string {
  const { a, r, revenues, docks, drones, partners, flyt, linkedin, level, revenue } = info.get(id)!;
  const cs = (claimBy.get(id) ?? ([] as R[])).sort((x, y) => x.claim_type.localeCompare(y.claim_type));
  const typeLabel = a.kind === "parent_body" ? "Group" : ((AGENCY_TYPE_LABELS as Record<string, string>)[a.agency_type] ?? human(a.agency_type));
  const li = linkedinPass.get(id);
  const kids = childrenBy.get(id) ?? ([] as R[]);
  const svc = new Set(cs.filter((c) => c.claim_type === "service_offered").map((c) => c.value?.service));
  const customers = cs.filter((c) => c.claim_type === "client_served");
  const comps = compBy.get(id) ?? ([] as R[]);
  const conf = (c: R) => c.confidence_override ?? c.confidence;
  const claimValue = (c: R) => {
    const v = c.value ?? {};
    if (c.claim_type === "service_offered") return esc(W.serviceLabels[v.service] ?? human(v.service));
    if (c.claim_type === "client_served") return esc(`${en(v.client_name ?? "")}${v.sector ? ` · ${W.sectorLabels[v.sector] ?? human(v.sector)}` : ""}`);
    if (c.claim_type === "company_revenue") return v.amount ? esc(`${money(v.amount, v.currency)}${v.fiscal_year ? ` (FY ${v.fiscal_year})` : ""}`) : "";
    if (c.claim_type === "stage") return esc(STAGE[c.stage] ?? human(c.stage));
    return esc(JSON.stringify(v));
  };

  const revRows = revenues.map((x) => [esc(money(x.amount, x.currency)), esc(x.fiscal_year ? `FY ${x.fiscal_year}` : "Year not stated"), esc(x.scope === "group" ? "Group" : "Company"), esc(BASIS[x.basis] ?? human(x.basis)), x.source === "db" ? `${quote(x.quote)}<div class="srcl">${dbSrc(x.item)}</div>` : `${quote(x.quote)}<div class="srcl">${webSrc(x.source_url)}</div>${x.note ? `<div class="meta">${esc(x.note)}</div>` : ""}`]);
  const droneRows = drones.map((d) => [esc(KIND[d.kind] ?? human(d.kind)), esc(ROLE[d.role] ?? human(d.role)), esc(en(d.summary)), esc([d.maker, d.model].filter(Boolean).join(" ")), esc(en(d.client_or_site)), `${quote(d.quote, d.quote_en)}<div class="srcl">${webSrc(d.source_url, d.page_date)}</div>`]);
  const dockRows = docks.map((d) => [`<b>${esc(d.maker || "Unknown")}</b> ${esc(d.model ?? "")}`, esc(ROLE[d.role] ?? human(d.role)), esc(en(d.client_or_site)), esc(en(d.status_words)), `${quote(d.quote, d.quote_en)}<div class="srcl">${webSrc(d.source_url, d.page_date)}</div>`]);
  const softRows = (r?.software ?? []).map((x: R) => [esc(x.name), `${quote(x.quote)}<div class="srcl">${webSrc(x.source_url)}</div>`]);
  const partnerRows = partners.map((p) => [`<b>${esc(p.partner)}</b>`, esc(en(p.relation)), `${quote(p.quote)}<div class="srcl">${webSrc(p.source_url, p.page_date)}</div>`]);
  const supplierRows = (r?.other_drone_suppliers ?? []).map((x: R) => [esc(x.name), esc(en(x.relation)), `${quote(x.quote)}<div class="srcl">${webSrc(x.source_url)}</div>`]);
  const crmRows = (crmBy.get(id) ?? ([] as R[])).map((c) => [esc(human(c.crm_system)), esc(c.crm_name), esc(human(c.kind)), esc(human(c.crm_status)), esc(c.account_manager ?? "")]);
  const postRows = (li?.drone_posts ?? []).map((p: R) => [esc(p.author), esc(en(p.date_shown)), esc(human(p.about)), `${quote(p.quote)}${p.post_url ? `<div class="srcl">${link(p.post_url, "Post")}</div>` : ""}`]);
  const browserRows = (browserBy.get(id) ?? ([] as R[])).filter((b) => b.kind !== "none" && b.kind !== "nothing" || b.found).map((b) => [link(b.url), esc(en(b.found)), `${quote(b.quote, b.quote_en)}${b.quote_note ? `<div class="meta">${esc(b.quote_note)}</div>` : ""}`]);
  const regional = (r?.structure?.regional_bodies ?? []) as R[];
  const factRows = cs.map((c) => [esc({ service_offered: W.services, client_served: W.customers, company_revenue: W.revenue, stage: "Stage" }[c.claim_type as string] ?? human(c.claim_type)), claimValue(c), `<span class="dot d-${esc(conf(c))}"></span>${esc(CONF[conf(c)] ?? human(conf(c)))}`, (evBy.get(c.id) ?? ([] as R[])).map((e) => `${quote(e.quote, e.quote_translation)}<div class="srcl">${dbSrc(e.source_item_id)}</div>`).join("")]);
  const contactRows = (contactBy.get(id) ?? ([] as R[])).sort((x, y) => (x.contact_status ? 0 : 1) - (y.contact_status ? 0 : 1)).map((c) => [esc(c.full_name), esc(en(c.title ?? "")), esc(c.contact_status ? STATUS[c.contact_status] ?? human(c.contact_status) : c.ai_proposed_status ? `AI suggestion: ${STATUS[c.ai_proposed_status] ?? c.ai_proposed_status}` : ""), c.is_former ? "Former" : "Current", day(c.role_last_confirmed), personById.get(c.person_id)?.linkedin_url ? link(personById.get(c.person_id)!.linkedin_url, "LinkedIn") : ""]);
  const eventRows = (presBy.get(id) ?? ([] as R[])).map((p) => { const e = editionById.get(p.edition_id); return [esc(seriesById.get(e?.series_id)?.name ?? ""), esc(e?.edition_label ?? ""), day(e?.start_date), esc(human(p.role)), `${quote(p.words)}<div class="srcl">${dbSrc(p.source_item_id)}</div>`]; });
  const ansRows = (ansBy.get(id) ?? ([] as R[])).filter((x) => x.status === "proposed").map((x) => [esc(human(x.question)), esc(human(x.field)), esc(typeof x.value === "string" ? x.value : JSON.stringify(x.value)), `${quote(x.words, x.words_en)}<div class="srcl">${dbSrc(x.source_item_id)}</div>`]);
  const pages = (r?.pages_read ?? []) as R[];
  const okPages = pages.filter((p) => p.result === "ok").length;
  const search = [a.canonical_name, a.native_name, a.domain, r?.website?.url, ...(aliasBy.get(id) ?? ([] as R[])).map((x) => x.alias), ...partners.map((p) => p.partner), ...docks.map((d) => d.maker)].join(" ").toLowerCase();
  const mark = { dji: `<span class="lv lv-dji">DJI Dock</span>`, dock: `<span class="lv lv-dock">Dock</span>`, drone: `<span class="lv lv-drone">Drones</span>`, mention: "", none: "" }[level] ?? "";

  return `<details class="acct${nested ? " child" : ""}" id="a-${id}" data-country="${esc(a.country_code)}" data-level="${level}" data-partner="${partners.length || (crmBy.get(id) ?? ([] as R[])).length || flyt ? 1 : 0}" data-q="${escRaw(search)}">
<summary><span class="nm">${esc(a.canonical_name)}${kids.length ? ` <span class="meta">${kids.length} child accounts</span>` : ""}</span><span class="cells"><span>${esc(country(a.country_code))}</span><span>${esc(typeLabel)}</span><span>${revenue ? esc(`${money(revenue.amount, revenue.currency)}${revenue.fiscal_year ? ` FY${String(revenue.fiscal_year).slice(2)}` : ""}${revenue.scope === "group" ? " group" : ""}`) : NF}</span><span>${mark}${flyt ? ` <span class="lv lv-flyt">FlytBase</span>` : ""}${partners.length ? ` <span class="lv lv-p">Partner</span>` : ""}</span></span></summary>
<div class="body">${statusCtl(id, a.canonical_name, true)}
${r?.summary ? `<p class="lede">${esc(en(r.summary))}</p>` : `<p class="nf">Web research not run for this account yet.</p>`}
<div class="grid2">
${sec("Account", dl([
    ["Website", r?.website?.url ? link(r.website.url) : a.domain ? link(`https://${a.domain}`, a.domain) : NF],
    ["LinkedIn", linkedin ? `${link(linkedin, linkedin.replace(/^https?:\/\/(www\.)?linkedin\.com/, ""))}${li?.linkedin?.url ? `<span class="meta">${esc([li.linkedin.page_name, li.linkedin.location, li.linkedin.followers].filter(Boolean).join(" · "))}</span>` : r?.linkedin?.found_via ? `<span class="meta">from ${esc(r.linkedin.found_via)}</span>` : ""}` : NF],
    ["Company type", esc(typeLabel)], ["Country", esc(country(a.country_code))], ["Other names", (aliasBy.get(id) ?? ([] as R[])).filter((x) => x.alias !== a.canonical_name).map((x) => esc(x.alias)).join(", ")],
    ["Parent account", a.parent_account_id ? (idSet.has(a.parent_account_id) ? `<a href="#a-${a.parent_account_id}">${esc(nameById.get(a.parent_account_id))}</a>` : esc(nameById.get(a.parent_account_id))) : r?.structure?.parent?.name ? `${esc(r.structure.parent.name)} <span class="meta">from the company's site, not linked in the app</span>` : ""],
    ["Child accounts", kids.map((k) => `<a href="#a-${k.account_id}">${esc(k.canonical_name)}</a>`).join("<br>")],
    ["Employees", r?.employees?.value ? `${esc(r.employees.value)} <span class="meta">${link(r.employees.source_url)}</span>` : ""],
    ["Tier", a.tier ? `Tier ${a.tier} <span class="meta">Fit ${a.fit_score ?? 0} · Intent ${a.intent_score ?? 0}</span>` : ""],
    ["Drone evidence", esc(LEVEL[level])], ["Uses FlytBase", flyt ? "Yes" : ""],
  ]))}
${sec(W.title, dl([
    [W.revenue, revenue ? esc(`${money(revenue.amount, revenue.currency)}${revenue.fiscal_year ? ` (FY ${revenue.fiscal_year})` : ""}, ${BASIS[revenue.basis] ?? human(revenue.basis)}${revenue.scope === "group" ? ", group figure" : ""}`) : NF],
    [W.services, svc.size ? [...svc].map((x) => `<span class="chip">${esc(W.serviceLabels[x] ?? human(x))}</span>`).join(" ") : NF],
    [W.customers, customers.length ? customers.slice(0, 12).map((c) => esc(en(c.value?.client_name))).join(", ") + (customers.length > 12 ? ` <span class="meta">and ${customers.length - 12} more in Facts</span>` : "") : NF],
    [W.competitors, comps.length ? comps.map((c) => (idSet.has(c.competitor_account_id) ? `<a href="#a-${c.competitor_account_id}">${esc(c.competitor_name)}</a>` : esc(c.competitor_name)) + ` <span class="meta">${esc(W.competitorWhy[c.reason] ?? human(c.reason))}</span>`).join("<br>") : NF],
  ]))}
</div>
${sec("Docks", table(["Maker and model", "Role", "Client or site", "Status in the page's words", "Proof"], dockRows, "No dock evidence found"), dockRows.length)}
${sec("Drone operations", table(["Type", "Role", "What we found", "Maker and model", "Client or site", "Proof"], droneRows, "No drone evidence found"), droneRows.length)}
${sec("Software", table(["Software", "Proof"], softRows, "No drone software named"), softRows.length)}
${sec("Partners", table(["Partner", "Relationship", "Proof"], partnerRows, "No link to our partners found") + (crmRows.length ? `<p class="sub2">In our CRM</p>${table(["System", "CRM name", "Kind", "Status", "Account manager"], crmRows)}` : ""), partnerRows.length)}
${supplierRows.length ? sec("Other drone suppliers", table(["Company", "Relationship", "Proof"], supplierRows), supplierRows.length) : ""}
${sec(W.revenue, table(["Amount", "Year", "Scope", "Source type", "Proof"], revRows, "No revenue figure found on a filing, annual report, ranking or press page"), revRows.length)}
${regional.length || r?.structure?.parent?.name ? sec("Account hierarchy", dl([["Parent on the company's site", r?.structure?.parent?.name ? `${esc(en(r.structure.parent.name))}${r.structure.parent.source_url ? ` <span class="meta">${link(r.structure.parent.source_url)}</span>` : ""}` : ""]]) + table(["Branch or regional company", "Place", "Source"], regional.map((x) => [esc(en(x.name)), esc(en(x.place)), link(x.source_url)])), regional.length) : ""}
${postRows.length ? sec("LinkedIn posts about drones", table(["Author", "Date shown", "About", "Post"], postRows), postRows.length) : ""}
${browserRows.length ? sec("Checked in the browser", table(["Page", "What we found", "Proof"], browserRows), browserRows.length) : ""}
${sec("Facts in the app", table(["Type", "Value", "Evidence", "Proof"], factRows, "No facts in the app yet"), factRows.length)}
${sec("Contacts", table(["Name", "Title", "Contact status", "Job", "Role last confirmed", "LinkedIn"], contactRows, "No contacts in the app yet"), contactRows.length)}
${eventRows.length ? sec("Events", table(["Event", "Edition", "Date", "Role", "Proof"], eventRows), eventRows.length) : ""}
${ansRows.length ? sec("AI suggestions pending review", table(["Question", "Field", "Value", "Words on the page"], ansRows), ansRows.length) : ""}
${r ? sec("Sources checked", `<p class="meta0">${pages.length} pages opened (${okPages} read, ${pages.length - okPages} blocked or empty), ${(r.searches ?? []).length} searches.</p><details class="more"><summary>Show pages opened</summary>${table(["Website", "Result"], pages.map((p) => [link(p.url, host(p.url)), esc(human(p.result))]))}</details>${r.gaps ? `<p class="gap"><b>Research gaps.</b> ${esc(en(r.gaps))}</p>` : ""}`) : ""}
<a class="back" href="#index">Back to account index</a>
</div></details>`;
}

// ---- report structure (global-original-research: findings first, enablement next, rigor at the back)
const I = [...info.values()];
const isGroup = (x: Info) => x.a.kind === "parent_body";
const djiList = I.filter((x) => x.dji);
const djiCompanies = djiList.filter((x) => !isGroup(x));
const dockList = I.filter((x) => !x.dji && x.level === "dock");
const partnerList = I.filter((x) => x.partners.length || x.flyt);
const talks: R[] = readJson(`${DIR}/talktracks.json`) ?? [];
const thesis: string = readJson(`${DIR}/thesis.json`)?.thesis ?? "";
const generated = new Date().toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });
const countries = [...new Set(accounts.map((a) => a.country_code))].sort((x, y) => country(x).localeCompare(country(y)));
const accByName = new Map(accounts.map((a) => [a.canonical_name, a]));
const acctLink = (n: string) => { const a = accByName.get(n); return a ? `<a class="al" href="#a-${a.account_id}">${esc(n)}</a>` : esc(n); };
const pct = (n: number, d: number) => (d ? Math.round((100 * n) / d) : 0);

// Evidence ladder: one hue, dark to light (sequential; dataviz: lightness steps evenly, labels + table carry the values)
const LADDER = ["dji", "dock", "drone", "mention", "none"] as const;
const LADDER_LABEL: Record<string, string> = { dji: "DJI Dock", dock: "Other dock", drone: "Drones, no dock", mention: "Writes about drones", none: "No drone evidence" };
const ladderCount = (xs: Info[]) => Object.fromEntries(LADDER.map((k) => [k, xs.filter((x) => x.level === k).length])) as Record<string, number>;

// ---- charts (inline SVG, thin marks, 4px rounded ends, 2px gaps, value labels, <title> tooltips)
function hbars(items: [string, number][], unit = "companies"): string {
  const max = Math.max(1, ...items.map(([, v]) => v));
  const rowH = 32, labelW = 200, barW = 240, w = labelW + barW + 40;
  const rows = items.map(([label, v], i) => {
    const bw = Math.max(v ? 4 : 0, Math.round((barW * v) / max));
    const y = i * rowH;
    return `<g><title>${esc(label)}: ${v} ${unit}</title><text x="${labelW - 10}" y="${y + 19}" text-anchor="end" class="cl">${esc(label)}</text><rect x="${labelW}" y="${y + 7}" width="${barW}" height="16" rx="4" class="track"/>${v ? `<rect x="${labelW}" y="${y + 7}" width="${bw}" height="16" rx="4" class="bar1"/>` : ""}<text x="${labelW + bw + 8}" y="${y + 20}" class="cv">${v}</text></g>`;
  }).join("");
  return `<svg class="chart" width="${w}" height="${items.length * rowH}" viewBox="0 0 ${w} ${items.length * rowH}" role="img" aria-label="${esc(items.map(([l, v]) => `${l} ${v}`).join(", "))}">${rows}</svg>`;
}
function ladderBar(counts: Record<string, number>, total: number, label: string): string {
  let x = 0;
  const W = 100;
  // percentages in an SVG width need a viewBox; use a 0..100 coordinate space instead
  const segs2 = LADDER.filter((k) => counts[k]).map((k) => {
    const w = (W * counts[k]!) / total;
    const g = w > 0.8 ? 0.5 : 0;
    const s = `<rect x="${x.toFixed(2)}" y="0" width="${Math.max(0.3, w - g).toFixed(2)}" height="10" class="lv-${k}"><title>${esc(label)}: ${LADDER_LABEL[k]} ${counts[k]} of ${total}</title></rect>`;
    x += w;
    return s;
  });
  return `<svg class="ladder" viewBox="0 0 100 10" preserveAspectRatio="none" role="img" aria-label="${esc(label)}: ${LADDER.map((k) => `${LADDER_LABEL[k]} ${counts[k]}`).join(", ")}">${segs2.join("")}</svg>`;
}
const legend = `<ul class="legend">${LADDER.map((k) => `<li><span class="sw lv-${k}"></span>${LADDER_LABEL[k]}</li>`).join("")}</ul>`;

// ---- Summary
const overall = ladderCount(I);
const kpis: [string, string, string][] = [
  [String(djiCompanies.length), "Companies with DJI Docks", `${djiList.length} accounts incl. one group parent`],
  [String(dockList.length), "Accounts with other docks", "other maker or maker not named"],
  [String(overall.drone), "Drones, no dock found", ""],
  [String(partnerList.length), "Linked to our partners or FlytBase", ""],
  [String(I.filter((x) => x.revenue).length), "Annual revenue found", `of ${accounts.length}`],
  [String(I.filter((x) => x.linkedin).length), "LinkedIn page found", `of ${accounts.length}`],
];

// ---- findings (finding cards: headline, one number, base, cut, so what, next best action, quote, chart, confidence notes)
const findingCards = findings.map((f, i) => `<article class="finding" id="f${i + 1}">
<div class="fhead"><span class="fnum">Finding ${i + 1}</span><h3>${esc(f.headline)}</h3></div>
<div class="fgrid"><div class="fmain">
<div class="hero"><b>${esc(f.number)}</b><span>${esc(f.number_label ?? "")}</span></div>
<p>${esc(f.body)}</p>
<dl class="fdl"><dt>Base</dt><dd>${esc(f.base)}</dd><dt>Strongest cut</dt><dd>${esc(f.cut)}</dd><dt>So what</dt><dd>${esc(f.so_what)}</dd><dt>Next best action</dt><dd><b>${esc(f.next)}</b></dd></dl>
</div><div class="fside">
${f.chart ? `<figure><figcaption>${esc(f.chart.title)}</figcaption>${hbars(f.chart.items)}</figure>` : ""}
${f.pairs ? `<figure><figcaption>Guarding firm and drone operator</figcaption><div class="pairs">${(f.pairs as string[][]).map(([g, o]) => `<div class="pair"><span>${esc(g)}</span><i aria-hidden="true"></i><span>${esc(o)}</span></div>`).join("")}</div></figure>` : ""}
${f.quote ? `<blockquote><p>${esc(f.quote.en || en(f.quote.text))}</p>${f.quote.en || wasTranslated(f.quote.text) ? `<p class="trn">Translated to English</p>` : ""}<footer>${esc(f.quote.who)} · ${link(f.quote.url, "source")}</footer></blockquote>` : ""}
</div></div>
<details class="conf"><summary>Confidence notes and accounts</summary><p>${esc(f.confidence ?? "")}</p><p class="meta0">Accounts: ${(f.accounts ?? []).map(acctLink).join(", ")}</p></details>
</article>`).join("");
const cheat = findings.map((f, i) => `<li><a href="#f${i + 1}"><span class="cn">${i + 1}</span><span>${esc(f.headline)}</span></a></li>`).join("");

// ---- front lists
const row = (x: Info, extra: string[]) => [`<a class="al" href="#a-${x.a.account_id}">${esc(x.a.canonical_name)}</a>`, esc(country(x.a.country_code)), ...extra];
const djiRows = djiList.map((x) => row(x, [x.docks.filter((d) => /dji/i.test(d.maker)).map((d) => esc(`${d.model || "Dock"}${d.client_or_site ? `, ${d.client_or_site}` : ""}`)).slice(0, 3).join("<br>"), esc([...new Set(x.docks.filter((d) => /dji/i.test(d.maker)).map((d) => ROLE[d.role] ?? d.role))].join(", ")), x.flyt ? `<span class="tag t-flyt">FlytBase</span>` : esc((x.r?.software ?? []).map((s: R) => s.name).join(", ")), (crmBy.get(x.a.account_id) ?? ([] as R[])).length ? "Yes" : `<span class="nf">No</span>`]));
const dockRowsFront = dockList.map((x) => row(x, [esc([...new Set(x.docks.map((d) => `${d.maker || "Unknown"}${d.model ? ` ${d.model}` : ""}`))].slice(0, 3).join(", ") || "Docked drones listed as a service"), esc([...new Set(x.docks.map((d) => ROLE[d.role] ?? d.role))].filter(Boolean).join(", "))]));
const partnerRowsFront = partnerList.map((x) => row(x, [esc([...new Set([...x.partners.map((p) => p.partner), ...(x.flyt ? ["FlytBase (our software)"] : [])])].join(", ")), esc(x.partners.map((p) => p.relation).filter(Boolean).slice(0, 2).join("; "))]));

// ---- regional comparison
const byCc = group(accounts, "country_code");
const ccOrder = [...byCc.keys()].sort((a, b) => byCc.get(b)!.length - byCc.get(a)!.length);
const regionalRows = ccOrder.map((cc) => { const xs = byCc.get(cc)!.map((a) => info.get(a.account_id)!); const c = ladderCount(xs); return { cc, xs, c }; });
const regionalChart = `<div class="reg">${[{ cc: "ALL", xs: I, c: overall }, ...regionalRows].map(({ cc, xs, c }) => `<div class="regrow${cc === "ALL" ? " all" : ""}"><span class="rl">${cc === "ALL" ? "All accounts" : esc(country(cc))} <span class="meta">n=${xs.length}</span></span>${ladderBar(c, xs.length, cc === "ALL" ? "All accounts" : country(cc))}<span class="rv">${pct(c.dji! + c.dock!, xs.length)}% with docks</span></div>`).join("")}</div>`;
const regionalTable = table(["Country", "Accounts", "DJI Dock", "Other dock", "Drones, no dock", "Writes about drones", "Partner links", "Revenue found"], regionalRows.map(({ cc, xs, c }) => [esc(country(cc)), String(xs.length), String(c.dji), String(c.dock), String(c.drone), String(c.mention), String(xs.filter((x) => x.partners.length || x.flyt).length), String(xs.filter((x) => x.revenue).length)]));

// ---- country one-pagers (3 local findings, one quote, one comparison to the whole)
const bestQuote = (xs: Info[]): { q: string; en?: string; who: string; url: string } | null => {
  for (const pick of [(x: Info) => x.docks.filter((d) => /dji/i.test(d.maker) && d.role !== "writes_about"), (x: Info) => x.docks.filter((d) => d.role !== "writes_about"), (x: Info) => x.drones.filter((d) => d.role === "operates")]) {
    for (const x of xs) { const d = pick(x).find((d: R) => d.quote && d.source_url); if (d) return { q: d.quote, en: d.quote_en, who: x.a.canonical_name, url: d.source_url }; }
  }
  return null;
};
const onePagerCcs = ["US", "GB", "BE", "NL"].filter((cc) => byCc.has(cc));
const otherCcs = ccOrder.filter((cc) => !onePagerCcs.includes(cc));
const onePager = (id: string, title: string, xs: Info[]) => {
  const c = ladderCount(xs);
  const dji = xs.filter((x) => x.dji && !isGroup(x));
  const docks = xs.filter((x) => x.level === "dock");
  const partners = xs.filter((x) => x.partners.length || x.flyt);
  const q = bestQuote([...dji, ...docks, ...xs]);
  const share = pct(c.dji! + c.dock!, xs.length), shareAll = pct(overall.dji! + overall.dock!, I.length);
  const items = [
    `<b>${c.dji! + c.dock!} of ${xs.length}</b> accounts run, trial or sell a dock (${share}%, against ${shareAll}% across all ${I.length}).`,
    dji.length ? `<b>DJI Docks:</b> ${dji.map((x) => `<a class="al" href="#a-${x.a.account_id}">${esc(x.a.canonical_name)}</a>`).join(", ")}.` : `<b>DJI Docks:</b> no page names a DJI Dock.${docks.length ? ` Docks with another maker or no maker named: ${docks.slice(0, 6).map((x) => `<a class="al" href="#a-${x.a.account_id}">${esc(x.a.canonical_name)}</a>`).join(", ")}${docks.length > 6 ? ` and ${docks.length - 6} more` : ""}.` : ""}`,
    partners.length ? `<b>Partner links:</b> ${partners.slice(0, 6).map((x) => `<a class="al" href="#a-${x.a.account_id}">${esc(x.a.canonical_name)}</a> (${esc([...new Set([...x.partners.map((p) => p.partner), ...(x.flyt ? ["FlytBase"] : [])])].join(", "))})`).join("; ")}${partners.length > 6 ? `; and ${partners.length - 6} more` : ""}.` : `<b>Partner links:</b> none found on the pages we read.`,
  ];
  return `<article class="op" id="${id}"><div class="ophead"><h3>${esc(title)}</h3><span class="meta">n=${xs.length} · revenue found for ${xs.filter((x) => x.revenue).length} · LinkedIn for ${xs.filter((x) => x.linkedin).length}</span></div>
${ladderBar(c, xs.length, title)}<ul class="opl">${items.map((t) => `<li>${t}</li>`).join("")}</ul>
${q ? `<blockquote class="small"><p>${esc(en(q.q, q.en))}</p>${wasTranslated(q.q, q.en) ? `<p class="trn">Translated to English</p>` : ""}<footer>${esc(q.who)} · ${link(q.url, "source")}</footer></blockquote>` : ""}</article>`;
};
const onePagers = [...onePagerCcs.map((cc) => onePager(`c-${cc}`, country(cc), byCc.get(cc)!.map((a) => info.get(a.account_id)!))), onePager("c-other", `Groups and other countries (${otherCcs.map(country).join(", ")})`, otherCcs.flatMap((cc) => byCc.get(cc)!.map((a) => info.get(a.account_id)!)))].join("");

// ---- talk tracks
const talkHtml = talks.map((t) => `<article class="talk"><div class="thead"><span class="fnum">Finding ${t.finding}</span><span class="tag">${esc(t.stage)}</span></div>
<ol class="steps"><li><b>Point of view</b><p>${esc(t.point_of_view)}</p></li><li><b>Reframe</b><p>${esc(t.reframe)}</p></li><li><b>Discovery question</b><p>${esc(t.discovery)}</p></li><li><b>Benchmark</b><p>${esc(t.benchmark)}</p></li></ol>
<dl class="fdl"><dt>Self-check for the buyer</dt><dd>${esc(t.self_check)}</dd>${(t.local ?? []).map(([cc, txt]: string[]) => `<dt>Local variant, ${esc(cc)}</dt><dd>${esc(txt)}</dd>`).join("")}<dt>Email subject line</dt><dd>${esc(t.subject)}</dd></dl></article>`).join("");

// ---- account index (skim table: country, then group with its child accounts)
const top = accounts.filter((a) => !(a.parent_account_id && idSet.has(a.parent_account_id)));
// ---- review status (owner, 23 Nov 2026): Qualified / Parked / Disqualified per account, kept in the artifact's shared store
const parkHint = (id: string) => {
  const x = info.get(id)!;
  const p = [...new Set(x.partners.map((q) => q.partner).filter(Boolean))];
  const c = (crmBy.get(id) ?? ([] as R[])).map((r) => `${human(r.kind)}${r.crm_status && r.crm_status !== "none" ? ` (${human(r.crm_status).toLowerCase()})` : ""}`);
  const bits = [...(p.length ? [`Partner: ${p.join(", ")}`] : []), ...(x.flyt ? ["Uses FlytBase"] : []), ...(c.length ? [`In FlytForce: ${[...new Set(c)].join(", ")}`] : [])];
  return bits.join(" · ");
};
const statusCtl = (id: string, name: string, withNotes: boolean) => {
  const hint = parkHint(id);
  return `<div class="stc${withNotes ? " big" : ""}"><select class="st" data-id="${id}" aria-label="Status for ${esc(name)}"><option value="">Select status</option><option value="qualified">Qualified</option><option value="parked">Parked</option><option value="disqualified">Disqualified</option></select><input class="rs" data-id="${id}" type="text" placeholder="Reason" aria-label="Reason for ${esc(name)}" hidden>${withNotes ? `<textarea class="nt" data-id="${id}" rows="2" placeholder="Notes" aria-label="Notes for ${esc(name)}"></textarea>` : ""}<span class="who" data-id="${id}"></span>${hint ? `<span class="hint">${esc(hint)}</span>` : ""}</div>`;
};
const idxRow = (a: R, depth: number): string => {
  const x = info.get(a.account_id)!;
  const typeLabel = a.kind === "parent_body" ? "Group" : ((AGENCY_TYPE_LABELS as Record<string, string>)[a.agency_type] ?? human(a.agency_type));
  const rev = x.revenue ? `${money(x.revenue.amount, x.revenue.currency)}${x.revenue.fiscal_year ? ` <span class="meta">FY${String(x.revenue.fiscal_year).slice(2)}${x.revenue.scope === "group" ? " group" : ""}</span>` : ""}` : `<span class="nf">Not found yet</span>`;
  const web = x.r?.website?.url || (a.domain ? `https://${a.domain}` : "");
  const kids = childrenBy.get(a.account_id) ?? ([] as R[]);
  const q = [a.canonical_name, a.native_name, a.domain, typeLabel, country(a.country_code), ...x.partners.map((p) => p.partner), ...x.docks.map((d) => d.maker)].join(" ").toLowerCase();
  return `<tr class="d${depth}" data-id="${a.account_id}" data-name="${esc(a.canonical_name)}" data-cc="${esc(country(a.country_code))}" data-type="${esc(typeLabel)}" data-level="${x.level}" data-q="${escRaw(q)}"${depth ? ` data-parent="${a.parent_account_id}"` : ""}><td class="nmc"><a class="al" href="#a-${a.account_id}">${esc(a.canonical_name)}</a>${kids.length ? ` <span class="meta">${kids.length} child accounts</span>` : ""}</td><td class="stcell">${statusCtl(a.account_id, a.canonical_name, false)}</td><td>${esc(typeLabel)}</td><td class="num">${rev}</td><td><span class="lvchip lv-${x.level}">${LADDER_LABEL[x.level]}</span></td><td>${esc([...new Set([...x.partners.map((p) => p.partner), ...(x.flyt ? ["FlytBase"] : [])])].join(", "))}</td><td>${x.linkedin ? link(x.linkedin, "LinkedIn") : ""}</td><td>${web ? link(web) : ""}</td></tr>${kids.map((k) => idxRow(k, depth + 1)).join("")}`;
};
const indexBody = ccOrder.map((cc) => {
  const tops = top.filter((a) => a.country_code === cc).sort((a, b) => (b.kind === "parent_body" ? 1 : 0) - (a.kind === "parent_body" ? 1 : 0) || a.canonical_name.localeCompare(b.canonical_name));
  if (!tops.length) return "";
  return `<tbody class="ccg" id="i-${cc}"><tr class="cch"><th colspan="8">${esc(country(cc))} <span class="meta">${byCc.get(cc)!.length} accounts</span></th></tr>${tops.map((a) => idxRow(a, 0)).join("")}</tbody>`;
}).join("");

// ---- account records (groups open to their child accounts)
const tree = top.map((a) => {
  const kids = childrenBy.get(a.account_id) ?? ([] as R[]);
  if (!kids.length) return card(a.account_id);
  return `<div class="grp">${card(a.account_id)}<details class="kids"><summary>${kids.length} child accounts of ${esc(a.canonical_name)}</summary>${kids.map((k) => card(k.account_id, true)).join("\n")}</details></div>`;
}).join("\n");

// ---- contents (sidebar index)
const toc: [string, string, [string, string][]?][] = [
  ["summary", "Summary"],
  ["cheat", "Cheat sheet"],
  ["findings", "Key findings", findings.map((f, i) => [`f${i + 1}`, `${i + 1}. ${f.number} ${f.number_label ?? ""}`])],
  ["dji", "Accounts with known DJI Docks"],
  ["docks", "Other docks"],
  ["partners", "Partners"],
  ["regional", "Regional comparison"],
  ["countries", "Country one-pagers", [...onePagerCcs.map((cc) => [`c-${cc}`, country(cc)] as [string, string]), ["c-other", "Groups and other countries"]]],
  ["talk", "Talk tracks"],
  ["index", "Account index", ccOrder.map((cc) => [`i-${cc}`, `${country(cc)} (${byCc.get(cc)!.length})`] as [string, string])],
  ["records", "Account records"],
  ["method", "Methodology"],
];
const tocHtml = `<ol class="toc">${toc.map(([id, label, subs], i) => `<li><a href="#${id}" data-spy="${id}"><span class="tn">${String(i + 1).padStart(2, "0")}</span>${esc(label)}</a>${subs?.length ? `<ol>${subs.map(([sid, sl]) => `<li><a href="#${sid}" data-spy="${sid}">${esc(sl)}</a></li>`).join("")}</ol>` : ""}</li>`).join("")}</ol>`;
const H = (id: string, n: number, title: string, lead = "") => `<header class="sh" id="${id}"><span class="sn">${String(n).padStart(2, "0")}</span><h2>${esc(title)}</h2>${lead ? `<p class="lead">${lead}</p>` : ""}</header>`;

let html = `<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1">
<title>SSP Account Dossier</title><meta name="claude:viewport-fit-sides" content="cover">
<link rel="preconnect" href="https://fonts.googleapis.com"><link href="https://fonts.googleapis.com/css2?family=Instrument+Sans:wght@400;500;600;700&family=JetBrains+Mono:wght@400;500&display=swap" rel="stylesheet">
<style>
:root{--paper:#F5F4EE;--raised:#fff;--fill:#ECEBE3;--ink:#0E1A13;--body:#4E5951;--mute:#7C837E;--line:#DDDBD2;--line2:#C9CDC4;--lime:#A3E635;--lime-deep:#3F6212;--lime-strong:#65A30D;--tint:#EEF5E3;--forest:#14321C;
--l-dji:#14321C;--l-dock:#3F6212;--l-drone:#65A30D;--l-mention:#BEF264;--l-none:#DDDBD2;--ok:#3F6212;--warn:#B45309;--bad:#B42318;--flyt:#4C3BA8}
*{box-sizing:border-box}html{scroll-behavior:smooth;scroll-padding-top:16px}body{margin:0;background:var(--paper);color:var(--ink);font:15px/1.6 "Instrument Sans",system-ui,sans-serif;-webkit-font-smoothing:antialiased}
a{color:var(--ink);text-decoration-color:var(--line2);text-underline-offset:3px}a:hover{text-decoration-color:var(--ink)}
.mono,.tn,.sn,.fnum,.tag,.lvchip,th,.kpi span,.eyebrow,button,.cn,figcaption,.toc-h{font-family:"JetBrains Mono",ui-monospace,monospace}
.layout{display:grid;grid-template-columns:272px minmax(0,1fr);min-height:100vh}
aside{position:sticky;top:env(safe-area-inset-top,0px);height:100vh;overflow-y:auto;border-right:1px solid var(--line);padding:28px 20px 40px;background:var(--paper)}
.brand{font-weight:700;font-size:15px}.brand small{display:block;font-family:"JetBrains Mono",monospace;font-weight:400;font-size:11px;color:var(--mute);margin-top:2px}
.toc-h{font-size:11px;text-transform:uppercase;letter-spacing:.08em;color:var(--mute);margin:24px 0 8px}
.toc,.toc ol{list-style:none;margin:0;padding:0}.toc>li{margin:2px 0}.toc a{display:flex;gap:10px;align-items:baseline;padding:6px 8px;border-radius:4px;text-decoration:none;font-size:14px;color:var(--body);min-height:32px}
.toc a:hover{background:var(--fill);color:var(--ink)}.toc a.on{color:var(--ink);background:var(--raised);box-shadow:inset 2px 0 0 var(--lime)}
.tn{font-size:11px;color:var(--mute);min-width:18px}.toc ol{margin:0 0 6px 28px;display:none}.toc li.open>ol{display:block}.toc ol a{font-size:13px;padding:4px 8px;min-height:28px}
main{padding:48px 56px 120px;max-width:1120px}
.eyebrow{font-size:12px;text-transform:uppercase;letter-spacing:.1em;color:var(--lime-deep)}
h1{font-size:52px;line-height:1.04;letter-spacing:-.02em;margin:10px 0 18px;font-weight:700}
.thesis{font-size:22px;line-height:1.4;max-width:780px;margin:0 0 14px;font-weight:500}
.base{color:var(--body);max-width:780px;margin:0}
.sh{margin:88px 0 24px;padding-top:24px;border-top:1px solid var(--ink)}.sn{font-size:12px;color:var(--lime-deep);letter-spacing:.08em}
h2{font-size:32px;line-height:1.15;letter-spacing:-.01em;margin:6px 0 8px;font-weight:600}.lead{color:var(--body);max-width:760px;margin:0}
h3{font-size:21px;line-height:1.3;margin:0;font-weight:600}h4{font-size:15px;margin:0 0 8px;font-weight:600}
.kpis{display:grid;grid-template-columns:repeat(3,1fr);gap:1px;background:var(--line);border:1px solid var(--line);border-radius:6px;overflow:hidden;margin:32px 0 20px}
.kpi{background:var(--raised);padding:18px 20px}.kpi b{display:block;font-size:40px;line-height:1;font-weight:600;font-variant-numeric:tabular-nums;margin-bottom:8px}.kpi span{font-size:11px;text-transform:uppercase;letter-spacing:.05em;color:var(--body)}.kpi i{display:block;font-style:normal;font-size:12px;color:var(--mute);margin-top:2px}
.panel{background:var(--raised);border:1px solid var(--line);border-radius:6px;padding:20px 24px}
.cheat{list-style:none;margin:0;padding:0;counter-reset:c}.cheat li{border-bottom:1px solid var(--line)}.cheat li:last-child{border:0}
.cheat a{display:grid;grid-template-columns:40px 1fr;gap:12px;padding:14px 4px;text-decoration:none;font-size:17px;line-height:1.4}.cheat a:hover{background:var(--paper)}.cn{font-size:14px;color:var(--lime-deep);padding-top:2px}
.finding{background:var(--raised);border:1px solid var(--line);border-radius:6px;margin:0 0 16px;padding:28px 28px 8px}
.fhead{margin-bottom:18px}.fnum{font-size:11px;text-transform:uppercase;letter-spacing:.08em;color:var(--lime-deep)}.fhead h3{font-size:24px;margin-top:6px;max-width:820px}
.fgrid{display:grid;grid-template-columns:minmax(0,1.15fr) minmax(0,1fr);gap:32px}
.hero{display:flex;align-items:baseline;gap:12px;margin-bottom:10px}.hero b{font-size:56px;line-height:1;font-weight:700;letter-spacing:-.02em;font-variant-numeric:tabular-nums}.hero span{color:var(--body);font-size:15px}
.fmain p{margin:0 0 14px;max-width:640px}.fdl{display:grid;grid-template-columns:150px 1fr;gap:8px 16px;margin:0 0 16px;font-size:14px}.fdl dt{color:var(--mute);font-size:13px}.fdl dd{margin:0}
figure{margin:0 0 18px}figcaption{font-size:11px;text-transform:uppercase;letter-spacing:.05em;color:var(--body);margin-bottom:10px}
.chart{max-width:100%;height:auto;display:block}.chart .cl{font-size:13px;fill:var(--body);font-family:"Instrument Sans",sans-serif}.chart .cv{font-size:13px;fill:var(--ink);font-weight:600;font-family:"Instrument Sans",sans-serif}.chart .track{fill:var(--fill)}.chart .bar1{fill:var(--lime-deep)}.chart g:hover .bar1{fill:var(--forest)}
blockquote{margin:0;padding:16px 18px;background:var(--tint);border-left:3px solid var(--lime-deep);border-radius:0 6px 6px 0}blockquote p{margin:0 0 6px;font-size:15px;line-height:1.5}blockquote .tr{color:var(--body);font-size:13px}blockquote footer{font-size:12px;color:var(--body)}blockquote.small{margin-top:14px}
.conf{border-top:1px solid var(--line);margin:8px -28px 0;padding:0 28px}.conf>summary{cursor:pointer;font-size:13px;color:var(--body);padding:12px 0;min-height:44px;list-style:none;display:flex;align-items:center}.conf>summary::before{content:"+";font-family:"JetBrains Mono",monospace;margin-right:8px}.conf[open]>summary::before{content:"−"}.conf p{font-size:14px;color:var(--body);margin:0 0 12px;max-width:820px}
.pairs{display:grid;gap:8px}.pair{display:grid;grid-template-columns:1fr 40px 1fr;align-items:center;font-size:14px}.pair span{background:var(--paper);border:1px solid var(--line);border-radius:4px;padding:8px 10px}.pair span:last-child{background:var(--tint);border-color:#cfe0b4}.pair i{height:2px;background:var(--lime-deep);margin:0 6px}
.tw{overflow-x:auto;border:1px solid var(--line);border-radius:6px;background:var(--raised)}table{border-collapse:collapse;width:100%;font-size:14px}
th{text-align:left;font-size:11px;text-transform:uppercase;letter-spacing:.04em;font-weight:500;color:var(--body);background:#FAF9F5;padding:10px 12px;border-bottom:1px solid var(--line);white-space:nowrap}
td{padding:10px 12px;border-bottom:1px solid var(--line);vertical-align:top}tbody tr:last-child td{border-bottom:0}.num{text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap}
.al{font-weight:600;text-decoration:none}.al:hover{text-decoration:underline}
.legend{display:flex;flex-wrap:wrap;gap:16px;list-style:none;margin:0 0 16px;padding:0;font-size:13px;color:var(--body)}.sw{display:inline-block;width:12px;height:12px;border-radius:3px;margin-right:6px;vertical-align:-1px}
.lv-dji{fill:var(--l-dji);background:var(--l-dji)}.lv-dock{fill:var(--l-dock);background:var(--l-dock)}.lv-drone{fill:var(--l-drone);background:var(--l-drone)}.lv-mention{fill:var(--l-mention);background:var(--l-mention)}.lv-none{fill:var(--l-none);background:var(--l-none)}
.ladder{width:100%;height:14px;display:block;border-radius:4px;overflow:hidden}
.reg{display:grid;gap:10px;margin-bottom:24px}.regrow{display:grid;grid-template-columns:200px 1fr 130px;gap:16px;align-items:center;font-size:14px}.regrow.all{font-weight:600;padding-bottom:10px;border-bottom:1px solid var(--line)}.rv{font-size:13px;color:var(--body);text-align:right;font-variant-numeric:tabular-nums}
.ops{display:grid;grid-template-columns:1fr 1fr;gap:16px}.op{background:var(--raised);border:1px solid var(--line);border-radius:6px;padding:22px 24px}.ophead{display:flex;justify-content:space-between;gap:12px;align-items:baseline;flex-wrap:wrap;margin-bottom:12px}
.opl{margin:16px 0 0;padding-left:18px;font-size:14px}.opl li{margin-bottom:8px}
.talk{background:var(--raised);border:1px solid var(--line);border-radius:6px;padding:24px 28px;margin-bottom:16px}.thead{display:flex;gap:12px;align-items:center;margin-bottom:14px}
.steps{list-style:none;margin:0 0 16px;padding:0;display:grid;grid-template-columns:repeat(4,1fr);gap:1px;background:var(--line);border:1px solid var(--line);border-radius:6px;overflow:hidden;counter-reset:s}
.steps li{background:var(--paper);padding:14px 16px;counter-increment:s}.steps b{display:block;font-size:12px;font-family:"JetBrains Mono",monospace;font-weight:500;text-transform:uppercase;color:var(--lime-deep);margin-bottom:6px}.steps b::before{content:counter(s) ". "}.steps p{margin:0;font-size:14px;line-height:1.5}
.tag{display:inline-block;font-size:11px;text-transform:uppercase;letter-spacing:.04em;border:1px solid var(--line2);border-radius:999px;padding:2px 9px;color:var(--body)}.t-flyt{border-color:var(--flyt);color:var(--flyt)}
.lvchip{display:inline-block;font-size:11px;padding:3px 8px;border-radius:999px;white-space:nowrap}.lvchip.lv-dji{background:var(--l-dji);color:#fff}.lvchip.lv-dock{background:var(--l-dock);color:#fff}.lvchip.lv-drone{background:#E3F0CF;color:var(--lime-deep)}.lvchip.lv-mention{background:#F3F8E8;color:var(--body)}.lvchip.lv-none{background:var(--fill);color:var(--mute)}
.ibar{display:flex;gap:10px;flex-wrap:wrap;align-items:center;margin:0 0 12px;position:sticky;top:env(safe-area-inset-top,0px);z-index:5;background:var(--paper);padding:10px 0}
.sbar{display:flex;gap:12px;flex-wrap:wrap;align-items:center;justify-content:space-between;margin:0 0 8px}.sc{font-weight:600;margin-left:4px}.io{display:flex;gap:8px}
.io button,.imp{min-height:36px;padding:0 14px;border:1px solid var(--line2);background:#fff;font-size:11px;text-transform:uppercase;font-family:"JetBrains Mono",monospace;cursor:pointer;display:inline-flex;align-items:center;color:var(--ink);position:relative}.imp input{position:absolute;width:1px;height:1px;opacity:0}.imp:focus-within{outline:2px solid var(--lime-deep)}
.savenote{margin:0 0 12px}
.stc{display:flex;flex-direction:column;gap:8px;min-width:180px}.stc.big{flex-direction:row;flex-wrap:wrap;align-items:flex-start;gap:8px;background:var(--paper);border:1px solid var(--line);border-radius:6px;padding:12px;margin-bottom:12px}
.stc select{-webkit-appearance:none;appearance:none;font:inherit;font-size:14px;line-height:1.3;min-height:44px;padding:10px 40px 10px 14px;border:1px solid var(--line2);border-radius:0;background-color:#fff;background-image:url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='12' height='8' viewBox='0 0 12 8'%3E%3Cpath d='M1 1.5l5 5 5-5' fill='none' stroke='%230E1A13' stroke-width='1.6'/%3E%3C/svg%3E");background-repeat:no-repeat;background-position:right 14px center;background-size:12px 8px;color:var(--ink);cursor:pointer;width:100%}
.stc select[data-v=qualified]{background-color:var(--lime);border-color:var(--lime-strong);font-weight:600}.stc select[data-v=parked]{background-color:#E7EAF0;border-color:#9AA6B8;font-weight:600}.stc select[data-v=disqualified]{background-color:#F6E3E1;border-color:#D9A39C;font-weight:600}
.stc input,.stc textarea{font:inherit;font-size:13px;padding:10px 14px;border:1px solid var(--line2);border-radius:0;background:#fff;min-height:40px}.stc.big input{flex:1 1 220px}.stc.big textarea{flex:1 1 100%;resize:vertical}.stc.big select{flex:0 0 200px}
.stc :disabled{opacity:.6;cursor:not-allowed}.hint,.who{font-size:12px;color:var(--body);flex-basis:100%}.who:empty{display:none}
.ibar input{flex:1 1 280px;font:inherit;min-height:44px;padding:8px 14px;border:1px solid var(--line2);border-radius:0;background:#fff}.ibar input:focus,button:focus-visible,summary:focus-visible,a:focus-visible{outline:2px solid var(--lime-deep);outline-offset:2px}
.chips{display:flex;gap:6px;flex-wrap:wrap}.chips button{min-height:36px;padding:0 12px;border:1px solid var(--line2);background:#fff;border-radius:999px;font-size:11px;text-transform:uppercase;cursor:pointer;color:var(--body)}.chips button[aria-pressed=true]{background:var(--lime);border-color:var(--lime);color:var(--ink)}
.shown{font-size:13px;color:var(--mute);margin-left:auto}
.idx td{padding:8px 12px}.idx .cch th{background:var(--paper);font-size:12px;color:var(--ink);padding:18px 12px 8px;border-bottom:1px solid var(--ink)}.idx tr.d1 .nmc{padding-left:36px;position:relative}.idx tr.d1 .nmc::before{content:"";position:absolute;left:18px;top:0;bottom:50%;width:10px;border-left:1px solid var(--line2);border-bottom:1px solid var(--line2)}.idx tr.d2 .nmc{padding-left:56px}
button{font:inherit}.btns{display:flex;gap:8px;margin-bottom:12px}.btns button{min-height:44px;padding:0 16px;border:1px solid var(--line2);background:#fff;font-size:12px;text-transform:uppercase;font-family:"JetBrains Mono",monospace;cursor:pointer}
.acct{background:var(--raised);border:1px solid var(--line);border-radius:6px;margin-bottom:6px;scroll-margin-top:16px}
.acct>summary{display:grid;grid-template-columns:minmax(220px,1.3fr) 2.6fr;gap:12px;align-items:center;cursor:pointer;list-style:none;padding:12px 16px;min-height:56px}
summary::-webkit-details-marker{display:none}.nm{font-weight:600}.cells{display:grid;grid-template-columns:1fr 1.4fr 1fr 1.4fr;gap:10px;font-size:13px;color:var(--body)}
.acct[open]>summary{border-bottom:1px solid var(--line);box-shadow:inset 3px 0 0 var(--lime)}
.grp{margin-bottom:6px}.grp>.acct{margin-bottom:0;border-bottom-left-radius:0;border-bottom-right-radius:0}
.kids{border:1px solid var(--line);border-top:0;background:#FAF9F5;border-radius:0 0 6px 6px;padding:0 0 4px 24px}
.kids>summary{cursor:pointer;list-style:none;padding:10px 12px;font-family:"JetBrains Mono",monospace;font-size:12px;text-transform:uppercase;color:var(--body);min-height:44px;display:flex;align-items:center}.kids>summary::before{content:"+";margin-right:8px}.kids[open]>summary::before{content:"−"}.kids .acct{margin:0 8px 6px 0}
.lv{display:inline-block;font-size:10px;text-transform:uppercase;padding:2px 7px;border-radius:999px;border:1px solid var(--line);margin-right:4px;font-family:"JetBrains Mono",monospace}.lv.lv-dji{background:var(--l-dji);border-color:var(--l-dji);color:#fff}.lv.lv-dock{background:var(--l-dock);border-color:var(--l-dock);color:#fff}.lv.lv-drone{background:#E3F0CF;border-color:#E3F0CF;color:var(--lime-deep)}.lv-flyt{border-color:var(--flyt);color:var(--flyt)}.lv-p{border-color:var(--line2);color:var(--body)}
.body{padding:16px 20px 24px}.lede{font-size:16px;max-width:860px;margin:0 0 8px}
.grid2{display:grid;grid-template-columns:1fr 1fr;gap:28px}section{margin-top:22px}.n{font-family:"JetBrains Mono",monospace;font-size:12px;color:var(--mute);font-weight:400;margin-left:6px}
dl{display:grid;grid-template-columns:160px 1fr;gap:6px 14px;margin:0;font-size:14px}dt{color:var(--mute);font-size:13px}dd{margin:0}
q{display:block;font-style:normal;white-space:pre-line;border-left:2px solid var(--line2);padding-left:10px}q::before,q::after{content:""}
.tr{color:var(--body);font-size:13px;padding-left:12px;margin-top:2px}.trn{color:var(--mute);font-size:11px;padding-left:12px;margin-top:2px}.srcl{margin-top:4px;font-size:12px;word-break:break-word}
.meta{color:var(--mute);font-size:12px;margin-left:6px;font-weight:400}.meta0{color:var(--body);font-size:13px}.nf{color:var(--mute)}.sub2{font-size:12px;color:var(--body);margin:12px 0 6px;text-transform:uppercase;font-family:"JetBrains Mono",monospace}
.chip{display:inline-block;font-size:11px;border:1px solid var(--line);border-radius:999px;padding:2px 8px;margin:0 4px 4px 0;text-transform:uppercase;font-family:"JetBrains Mono",monospace}
.dot{display:inline-block;width:8px;height:8px;border-radius:50%;margin-right:6px;background:var(--mute)}.d-verified{background:var(--ok)}.d-likely{background:var(--warn)}.d-sources_disagree{background:var(--bad)}
.more>summary{cursor:pointer;font-size:13px;color:var(--body);margin:6px 0;min-height:36px;list-style:none}.qs{font-size:12px;color:var(--body);columns:2}.gap{font-size:13px;color:var(--body);background:#FAF9F5;border:1px solid var(--line);padding:10px 12px;border-radius:4px}
.back{display:inline-block;margin-top:10px;font-size:12px;font-family:"JetBrains Mono",monospace;text-transform:uppercase;color:var(--body)}
.method{max-width:820px}.method p,.method li{font-size:15px}
.menu{display:none}
@media (max-width:1100px){.fgrid{grid-template-columns:1fr}.ops{grid-template-columns:1fr}.steps{grid-template-columns:1fr 1fr}}
@media (max-width:860px){.layout{grid-template-columns:minmax(0,1fr)}.toc-h{display:none}aside.open .toc-h{display:block}aside{position:static;height:auto;border-right:0;border-bottom:1px solid var(--line);padding:16px}.toc{display:none}aside.open .toc{display:block}.menu{display:inline-flex;align-items:center;min-height:44px;margin-top:8px;padding:0 14px;border:1px solid var(--line2);background:#fff;font-family:"JetBrains Mono",monospace;font-size:12px;text-transform:uppercase}
main{padding-block:24px 80px;padding-left:max(16px,env(safe-area-inset-left,0px));padding-right:max(16px,env(safe-area-inset-right,0px))}h1{font-size:34px}.thesis{font-size:18px}.kpis{grid-template-columns:1fr 1fr}.regrow{grid-template-columns:1fr;gap:4px}.rv{text-align:left}.steps{grid-template-columns:1fr}.fdl,dl{grid-template-columns:1fr}.grid2{grid-template-columns:1fr}.acct>summary{grid-template-columns:1fr}.cells{grid-template-columns:1fr 1fr}.qs{columns:1}}
@media print{aside,.ibar,.btns{display:none}.layout{display:block}details{display:block}}
</style></head><body><div class="layout">
<aside id="side"><div class="brand">SSP Account Dossier<small>Secura Intelligence · ${esc(generated)}</small></div><button class="menu" id="menu" type="button" aria-expanded="false" aria-controls="side">Contents</button><div class="toc-h">Contents</div>${tocHtml}</aside>
<main>
<div id="summary"><div class="eyebrow">Account research · Private security · ${esc(generated)}</div>
<h1>SSP Account Dossier</h1>
<p class="thesis">${esc(thesis)}</p>
<p class="base">Base: ${accounts.length} SSP accounts (${accounts.length - accounts.filter((a) => a.kind === "parent_body").length} companies, ${accounts.filter((a) => a.kind === "parent_body").length} groups) in ${countries.length} countries, each checked on its own website, in web and news search, on LinkedIn and in official registers. Every finding quotes the page it came from. "Not found yet" means the pages we read do not say; it is not proof of absence.</p>
<div class="kpis">${kpis.map(([v, k, i]) => `<div class="kpi"><b>${esc(v)}</b><span>${esc(k)}</span>${i ? `<i>${esc(i)}</i>` : ""}</div>`).join("")}</div>
<div class="panel"><figure><figcaption>All ${I.length} accounts by drone evidence</figcaption>${ladderBar(overall, I.length, "All accounts")}</figure>${legend}<p class="meta0">${LADDER.map((k) => `${LADDER_LABEL[k]} ${overall[k]}`).join(" · ")}</p></div></div>

${H("cheat", 2, "Cheat sheet", "The seven findings in one line each. Select one to read its finding card.")}
<div class="panel"><ol class="cheat">${cheat}</ol></div>

${H("findings", 3, "Key findings", "Ranked by how much they change what sales and marketing do next. Each card gives the base, the strongest cut, what it means and the next best action, with a quote and a chart.")}
${findingCards}

${H("dji", 4, "Accounts with known DJI Docks", "A DJI Dock named on a page with dock words. A DJI dock aircraft alone does not count.")}
${table(["Account", "Country", "Dock and site", "Role", "Software", "In FlytForce"], djiRows, "None found")}

${H("docks", 5, "Other docks", "Docks from other makers, docks whose page names no maker, and companies offering docked drones as a service.")}
${table(["Account", "Country", "Dock", "Role"], dockRowsFront, "None found")}

${H("partners", 6, "Partners", "Links to a company on our partner list, or use of FlytBase, with proof on each account record.")}
${table(["Account", "Country", "Partner", "Relationship"], partnerRowsFront, "None found")}

${H("regional", 7, "Regional comparison", "Where each country's accounts sit on the drone evidence ladder. Small countries have few accounts, so read their bars as examples, not shares.")}
<div class="panel">${legend}${regionalChart}</div>
<h4 style="margin-top:24px">Table view</h4>${regionalTable}

${H("countries", 8, "Country one-pagers", "Three local findings, one quote and one comparison to the whole, for the four countries we researched in depth and for the rest.")}
<div class="ops">${onePagers}</div>

${H("talk", 9, "Talk tracks", "For the three findings a rep can use with a buyer: point of view, reframe, discovery question and benchmark, with local variants.")}
${talkHtml}

${H("index", 10, "Account index", "Every account on one page, by country, with each group's child accounts underneath. Set a status for each account: Qualified for next steps such as an email or a brief, Parked if it already works with one of our partners, or Disqualified. Select a name to open its full record.")}
<div class="ibar"><input id="iq" type="search" placeholder="Search name, website, partner or dock maker" aria-label="Search the account index"><div class="chips" role="group" aria-label="Drone evidence">${["", ...LADDER].map((k) => `<button type="button" data-lv="${k}" aria-pressed="${k === "" ? "true" : "false"}">${k ? LADDER_LABEL[k] : "All"}</button>`).join("")}</div><span class="shown" id="ishown"></span></div>
<div class="sbar"><div class="chips" role="group" aria-label="Status">${[["", "All statuses"], ["none", "No status"], ["qualified", "Qualified"], ["parked", "Parked"], ["disqualified", "Disqualified"]].map(([k, l]) => `<button type="button" data-st="${k}" aria-pressed="${k === "" ? "true" : "false"}">${l} <b class="sc" data-count="${k}"></b></button>`).join("")}</div><div class="io"><button type="button" id="exp">Export CSV</button><label class="imp">Import CSV<input type="file" id="imp" accept=".csv,text/csv"></label></div></div>
<p class="meta0 savenote" id="savenote">Loading saved statuses…</p>
<div class="tw"><table class="idx"><thead><tr><th>Account</th><th>Status</th><th>Company type</th><th class="num">Annual revenue</th><th>Drone evidence</th><th>Partners</th><th>LinkedIn</th><th>Website</th></tr></thead>${indexBody}</table></div>

${H("records", 11, "Account records", "The full record for each account: summary, account details, About this company, docks, drone operations, software, partners, revenue, hierarchy, LinkedIn posts, facts and contacts in the app, and every page checked.")}
<div class="btns"><button id="open" type="button">Expand all</button><button id="close" type="button">Collapse all</button></div>
<div id="list">${tree}</div>

${H("method", 12, "Methodology")}
<div class="method">${readJson(`${DIR}/method.json`)?.html ?? ""}</div>
</main></div>
<script>
const $=id=>document.getElementById(id);
// contents: highlight the section in view
const links=[...document.querySelectorAll('.toc a[data-spy]')];const byId=new Map(links.map(a=>[a.dataset.spy,a]));
const obs=new IntersectionObserver(es=>{for(const e of es){if(e.isIntersecting){const a=byId.get(e.target.id);if(!a)continue;const top=a.closest('.toc>li');links.forEach(l=>l.classList.remove('on'));document.querySelectorAll('.toc>li').forEach(li=>li.classList.remove('open'));a.classList.add('on');top.classList.add('open');top.querySelector(':scope>a').classList.add('on')}}},{rootMargin:'0px 0px -75% 0px'});
byId.forEach((_,id)=>{const el=document.getElementById(id);if(el)obs.observe(el)});
$('menu').onclick=()=>{const s=$('side');const o=s.classList.toggle('open');$('menu').setAttribute('aria-expanded',o)};
// account index filter
let lv='';const rows=[...document.querySelectorAll('.idx tbody tr[data-q]')];
function fi(){const s=$('iq').value.trim().toLowerCase();let n=0;for(const r of rows){const ok=(!s||r.dataset.q.includes(s))&&(!lv||r.dataset.level===lv);r.hidden=!ok;if(ok)n++}
 for(const g of document.querySelectorAll('.idx tbody.ccg')){g.hidden=![...g.querySelectorAll('tr[data-q]')].some(r=>!r.hidden)}$('ishown').textContent=n+' of '+rows.length+' accounts'}
$('iq').addEventListener('input',fi);document.querySelectorAll('.chips button').forEach(b=>b.onclick=()=>{lv=b.dataset.lv;document.querySelectorAll('.chips button').forEach(x=>x.setAttribute('aria-pressed',x===b));fi()});fi();
// review status: one store; every control with the same data-id stays in sync
const LBL={qualified:'Qualified',parked:'Parked',disqualified:'Disqualified'};
let ST={},DB=null,USER=null,ME=null,RO=false;const KEY='ssp-dossier-status-v1';
const allIds=[...new Set([...document.querySelectorAll('.st')].map(s=>s.dataset.id))];
const note=t=>{$('savenote').textContent=t};
function fmt(at){try{return new Date(at).toLocaleDateString('en-GB',{day:'numeric',month:'short',year:'numeric'})}catch(e){return ''}}
async function who(){if(!USER)return;const ids=[...new Set(Object.values(ST).map(v=>v.by).filter(Boolean))];let ps={};try{ps=await USER.profiles(ids)}catch(e){}
 for(const id of allIds){const v=ST[id];const t=v&&v.status?('Set'+(v.by?' by '+((ps[v.by]&&ps[v.by].name)||'someone'):'')+(v.at?' on '+fmt(v.at):'')):'';document.querySelectorAll('.who[data-id="'+id+'"]').forEach(e=>e.textContent=t)}}
function paint(id){const v=ST[id]||{};document.querySelectorAll('.st[data-id="'+id+'"]').forEach(s=>{if(document.activeElement!==s)s.value=v.status||'';s.dataset.v=v.status||'';s.disabled=RO});
 document.querySelectorAll('.rs[data-id="'+id+'"]').forEach(i=>{if(document.activeElement!==i)i.value=v.reason||'';i.hidden=!(v.status==='parked'||v.status==='disqualified');i.placeholder='Reason';i.disabled=RO});
 document.querySelectorAll('.nt[data-id="'+id+'"]').forEach(t=>{if(document.activeElement!==t)t.value=v.notes||'';t.disabled=RO})}
function paintAll(){allIds.forEach(paint);counts();fi();who()}
function counts(){const c={'':allIds.length,none:0,qualified:0,parked:0,disqualified:0};allIds.forEach(id=>{const s=(ST[id]||{}).status;c[s||'none']++});document.querySelectorAll('.sc').forEach(b=>b.textContent=c[b.dataset.count])}
const local={load(){try{return JSON.parse(localStorage.getItem(KEY)||'{}')||{}}catch(e){return {}}},save(){try{localStorage.setItem(KEY,JSON.stringify(ST))}catch(e){note('This browser cannot save statuses. Use Export CSV before you close the page.')}}};
const busy={},timers={};
async function write(id){if(busy[id]){busy[id]=2;return}busy[id]=1;
 try{const v=ST[id];const ref=DB.collection('status').doc(id);if(!v||(!v.status&&!v.reason&&!v.notes))await ref.delete();else await ref.set(v)}
 catch(e){if(e&&e.code==='invalid_argument'){RO=true;paintAll();note('You can view the statuses but not change them on this page.')}else if(e&&e.code==='quota_exceeded'){note('The shared store is full; statuses are not being saved.')}else note('A status could not be saved. Check your connection and try again.')}
 const again=busy[id]===2;busy[id]=0;if(again)write(id)}
function set(id,k,val,debounce){const v=Object.assign({},ST[id]||{});v[k]=val;v.at=new Date().toISOString();if(ME)v.by=ME;if(!v.status&&!v.reason&&!v.notes)delete ST[id];else ST[id]=v;
 paint(id);counts();fi();who();if(DB){clearTimeout(timers[id]);timers[id]=setTimeout(()=>write(id),debounce?700:0)}else local.save()}
document.addEventListener('change',e=>{const t=e.target;if(t.classList.contains('st'))set(t.dataset.id,'status',t.value,false)});
document.addEventListener('input',e=>{const t=e.target;if(t.classList.contains('rs'))set(t.dataset.id,'reason',t.value,true);if(t.classList.contains('nt'))set(t.dataset.id,'notes',t.value,true)});
let sf='';document.querySelectorAll('.sbar .chips button').forEach(b=>b.onclick=()=>{sf=b.dataset.st;document.querySelectorAll('.sbar .chips button').forEach(x=>x.setAttribute('aria-pressed',x===b));fi()});
const fi0=fi;fi=function(){fi0();if(!sf)return;let n=0;for(const r of rows){if(r.hidden)continue;const s=(ST[r.dataset.id]||{}).status||'none';if(s!==sf)r.hidden=true;else n++}for(const g of document.querySelectorAll('.idx tbody.ccg')){g.hidden=![...g.querySelectorAll('tr[data-q]')].some(r=>!r.hidden)}$('ishown').textContent=n+' of '+rows.length+' accounts'};
ST=local.load();paintAll();note('Statuses are saved in this browser only. Use Export CSV to keep or share them.');
(async()=>{const c=window.claude;if(!c||!c.use)return;let db=null;try{db=await c.use('db')}catch(e){}if(!db)return;DB=db;
 try{USER=await c.use('user');if(USER){ME=await USER.id();const w=await USER.can('data.write');if(w===false)RO=true}}catch(e){}
 ST={};paintAll();note('Loading saved statuses…');
 const tm=setTimeout(()=>note('Saved statuses cannot be reached yet. They will appear when the connection returns.'),10000);
 DB.collection('status').onSnapshot(snap=>{const next={};snap.docs.forEach(d=>{if(d.exists)next[d.id]=Object.assign({},d.data())});
  for(const id of Object.keys(busy))if(busy[id]&&ST[id])next[id]=ST[id];ST=next;paintAll();
  if(!snap.metadata.fromCache){clearTimeout(tm);note(RO?'Statuses are shared with everyone who opens this page. You can view them but not change them.':'Statuses save automatically and are shared with everyone who opens this page.')}},
  err=>{clearTimeout(tm);note('Saved statuses could not be loaded on this view.')})})();
const q=v=>'"'+String(v??'').replace(/"/g,'""')+'"';
$('exp').onclick=async()=>{const head=['account_id','account','country','company_type','status','reason','notes','set_at'];const lines=[head.join(',')];for(const r of rows){const v=ST[r.dataset.id]||{};lines.push([r.dataset.id,r.dataset.name,r.dataset.cc,r.dataset.type,LBL[v.status]||'',v.reason||'',v.notes||'',v.at||''].map(q).join(','))}
 const name='ssp-account-status-'+new Date().toISOString().slice(0,10)+'.csv',data='\\ufeff'+lines.join('\\r\\n');let dl=null;try{dl=window.claude&&window.claude.use?await window.claude.use('downloads'):null}catch(e){}
 if(dl){try{await dl.save({filename:name,data});note('Saved '+name+'.')}catch(e){note('The file was not saved.')}return}
 const b=new Blob([data],{type:'text/csv'});const a=document.createElement('a');a.href=URL.createObjectURL(b);a.download=name;document.body.appendChild(a);a.click();a.remove()};
function parseCsv(t){const out=[];let row=[],f='',inq=false;t=t.replace(/^\\ufeff/,'');for(let i=0;i<t.length;i++){const ch=t[i];if(inq){if(ch==='"'){if(t[i+1]==='"'){f+='"';i++}else inq=false}else f+=ch}else if(ch==='"')inq=true;else if(ch===','){row.push(f);f=''}else if(ch==='\\n'||ch==='\\r'){if(ch==='\\r'&&t[i+1]==='\\n')i++;row.push(f);out.push(row);row=[];f=''}else f+=ch}if(f||row.length){row.push(f);out.push(row)}return out}
$('imp').onchange=async e=>{const file=e.target.files[0];if(!file)return;if(RO){note('You can view the statuses but not change them on this page.');return}const rowsIn=parseCsv(await file.text());const h=rowsIn.shift()||[];const ix=k=>h.indexOf(k);const back={Qualified:'qualified',Parked:'parked',Disqualified:'disqualified'};let n=0;
 for(const r of rowsIn){const id=r[ix('account_id')];if(!id||!allIds.includes(id))continue;const st=back[r[ix('status')]]||'';const v={status:st,reason:r[ix('reason')]||'',notes:r[ix('notes')]||'',at:r[ix('set_at')]||new Date().toISOString()};if(ME)v.by=ME;if(!st&&!v.reason&&!v.notes)delete ST[id];else ST[id]=v;n++;if(DB)await write(id)}
 if(!DB)local.save();paintAll();note('Imported '+n+' accounts from '+file.name+'.');e.target.value=''};
// records
const cards=[...document.querySelectorAll('.acct')];
$('open').onclick=()=>{document.querySelectorAll('.kids').forEach(k=>k.open=true);cards.forEach(r=>r.open=true)};$('close').onclick=()=>{cards.forEach(r=>r.open=false);document.querySelectorAll('.kids').forEach(k=>k.open=false)};
function go(h){const el=document.querySelector(h);if(!el)return;let p=el.parentElement;while(p){if(p.tagName==='DETAILS')p.open=true;p=p.parentElement}el.open=true;el.scrollIntoView()}
document.addEventListener('click',e=>{const a=e.target.closest('a[href^="#a-"]');if(a){e.preventDefault();go(a.getAttribute('href'));history.replaceState(null,'',a.getAttribute('href'))}});
if(location.hash.startsWith('#a-'))go(location.hash);
</script></body></html>`;

if (COLLECT) {
  const list = [...foreign];
  const cached: Record<string, string> = {};
  for (let i = 0; i < list.length; i += 100) {
    const { data, error } = await s.from("text_translation").select("original, english, is_english").in("original", list.slice(i, i + 100));
    if (error) throw new Error(`text_translation: ${error.message}`);
    for (const r of data ?? []) if (r.english && !r.is_english) cached[r.original] = r.english;
  }
  const merged = { ...TR, ...cached };
  writeFileSync(`${DIR}/translations.json`, JSON.stringify(merged, null, 1));
  const missing = list.filter((t) => !merged[t]);
  writeFileSync(`${DIR}/to-translate.json`, JSON.stringify(missing, null, 1));
  console.log(`collect: ${list.length} foreign strings, ${Object.keys(cached).length} from the app's cache, ${missing.length} still to translate`);
}
// Dutch and Spanish organisation names inside joined lists: English names (owner: no foreign language on the page)
const PHRASES: [string, string][] = [
  ["Bedrijveninvesteringszone Krabbepolder-Zeehavengebied Zuid", "Krabbepolder-Zeehavengebied South Business Investment Zone"],
  ["Gemeente Hardinxveld-Giessendam", "Municipality of Hardinxveld-Giessendam"],
  ["Bedrijvenkring Ondernemend Veenendaal", "Veenendaal Business Association"],
  ["Meldkamer Midden-Nederland", "Central Netherlands Control Room"],
  ["Veiligheidsregio Utrecht", "Utrecht Safety Region"],
  ["Securitas Seguridad España", "Securitas Spain"],
];
for (const [a, b] of PHRASES) html = html.split(a).join(b);
const page = process.argv.includes("--artifact")
  ? html.replace(/^<!doctype html><html lang="en"><head><meta charset="utf-8"><meta name="viewport"[^>]*>/, "").replace("</head><body>", "").replace(/<\/body><\/html>$/, "")
  : html;
writeFileSync(OUT, page);
const missing = findings.flatMap((f) => (f.accounts ?? []).filter((n: string) => !accByName.has(n)));
console.log(`wrote ${OUT}: ${accounts.length} accounts, DJI companies ${djiCompanies.length} (${djiList.length} accounts), other docks ${dockList.length}, partners ${partnerList.length}, LinkedIn ${I.filter((x) => x.linkedin).length}, revenue ${I.filter((x) => x.revenue).length}, ladder ${JSON.stringify(overall)}${missing.length ? `, unmatched finding accounts: ${missing.join("; ")}` : ""}, ${(html.length / 1024).toFixed(0)} KB`);
