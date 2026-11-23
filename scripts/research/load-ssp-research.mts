/**
 * Owner decision 31 (S-local-112, 23 Nov 2026): enter the SSP dossier's research as it is, one record per SSP account,
 * through `upsert_account_research` (accounts.write, audited). Not facts: nothing here proposes, accepts or scores.
 * Everything is stored in English: a translated quote keeps its original words beside it as `quote_original`.
 *   npx tsx --env-file=.env.local scripts/research/load-ssp-research.mts            # dry run: counts and one sample
 *   npx tsx --env-file=.env.local scripts/research/load-ssp-research.mts --write    # write every SSP account
 * Sources: docs/research/private-security/dossier-2026-11-23/out/{batch-*,linkedin,browser-pass}.json + translations.json,
 * plus the account's own company_revenue and service_offered facts (as the dossier did).
 */
import { createHash } from "node:crypto";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import { createClient } from "@supabase/supabase-js";

type R = Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any
const WRITE = process.argv.includes("--write");
const DIR = "docs/research/private-security/dossier-2026-11-23";
const SOURCE = "ssp-dossier-2026-11-23";
const RESEARCHED_ON = "2026-11-23";
const readJson = (f: string) => (existsSync(f) ? JSON.parse(readFileSync(f, "utf8")) : null);

const password = `${createHash("sha256").update("secura-p3-db-tests:approver").digest("hex").slice(0, 24)}Aa1!`;
const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!, { auth: { persistSession: false } });
const { error: signErr } = await db.auth.signInWithPassword({ email: "p3-test-approver@flytbase.com", password });
if (signErr) throw signErr;

// ---- English: the dossier's translations (exact strings), else the research's own English text
const TR: Record<string, string> = readJson(`${DIR}/translations.json`) ?? {};
const PHRASES: [string, string][] = [
  ["Bedrijveninvesteringszone Krabbepolder-Zeehavengebied Zuid", "Krabbepolder-Zeehavengebied South Business Investment Zone"],
  ["Gemeente Hardinxveld-Giessendam", "Municipality of Hardinxveld-Giessendam"],
  ["Bedrijvenkring Ondernemend Veenendaal", "Veenendaal Business Association"],
  ["Meldkamer Midden-Nederland", "Central Netherlands Control Room"],
  ["Veiligheidsregio Utrecht", "Utrecht Safety Region"],
  ["Securitas Seguridad España", "Securitas Spain"],
];
function en(t: unknown): string {
  let s = String(t ?? "").trim();
  if (!s) return "";
  if (TR[s]) s = TR[s]!;
  for (const [a, b] of PHRASES) s = s.split(a).join(b);
  return s;
}
/** A quote in English, with the page's own words kept beside it when they differ. */
function q(quote: unknown, given?: unknown): { quote: string; quote_original?: string } {
  const orig = String(quote ?? "").trim();
  const g = String(given ?? "").trim();
  const english = g && g !== orig ? g : en(orig);
  return english && english !== orig ? { quote: english, quote_original: orig } : { quote: orig };
}
const site = (u?: string) => String(u ?? "").trim();

// ---- research files
const research = new Map<string, R>();
for (const f of readdirSync(`${DIR}/out`).filter((f) => f.startsWith("batch-")).sort()) for (const r of readJson(`${DIR}/out/${f}`) ?? []) research.set(r.account_id, r);
const linkedin = new Map<string, R>(((readJson(`${DIR}/out/linkedin.json`) ?? []) as R[]).map((r) => [r.account_id, r]));
const browser = new Map<string, R[]>();
for (const b of (readJson(`${DIR}/out/browser-pass.json`) ?? []) as R[]) browser.set(b.account_id, [...(browser.get(b.account_id) ?? []), b]);

// ---- SSP accounts and the facts the dossier also used
const accounts: R[] = [];
for (let from = 0; ; from += 1000) {
  const { data, error } = await db.from("account").select("id, canonical_name, kind").eq("segment", "ssp").is("merged_into_id", null).range(from, from + 999);
  if (error) throw error;
  accounts.push(...data);
  if (data.length < 1000) break;
}
const ids = accounts.map((a) => a.id as string);
const claims: R[] = [];
for (let i = 0; i < ids.length; i += 100) {
  const { data, error } = await db.from("claim").select("id, subject_account_id, claim_type, value, status").in("subject_account_id", ids.slice(i, i + 100)).in("claim_type", ["company_revenue", "service_offered"]);
  if (error) throw error;
  claims.push(...data);
}
const evidence = new Map<string, R>();
const cids = claims.filter((c) => c.claim_type === "company_revenue").map((c) => c.id);
for (let i = 0; i < cids.length; i += 100) {
  const { data, error } = await db.from("claim_evidence").select("claim_id, quote, quote_translation, source_item:source_item_id(url)").in("claim_id", cids.slice(i, i + 100));
  if (error) throw error;
  for (const e of data ?? []) if (!evidence.has(e.claim_id)) evidence.set(e.claim_id, e);
}

function build(a: R): R | null {
  const id = a.id as string;
  const r = research.get(id);
  const li = linkedin.get(id);
  const br = browser.get(id) ?? [];
  if (!r && !li && !br.length) return null;
  const mine = claims.filter((c) => c.subject_account_id === id && c.status !== "rejected");
  const services = new Set(mine.filter((c) => c.claim_type === "service_offered").map((c) => c.value?.service));

  const docks = [
    ...((r?.docks ?? []) as R[]).map((d) => ({ maker: d.maker || "Unknown", model: en(d.model), role: d.role ?? "", client_or_site: en(d.client_or_site), status_words: en(d.status_words), ...q(d.quote, d.quote_en), source_url: site(d.source_url), page_date: en(d.page_date) })),
    ...br.filter((x) => x.kind === "docks").map((x) => ({ maker: x.maker || "Unknown", model: en(x.model), role: x.role ?? "", client_or_site: en(x.client_or_site), status_words: en(x.found), ...q(x.quote, x.quote_en), source_url: site(x.url), page_date: en(x.page_date) })),
  ];
  const drones = [
    ...((r?.drone_operations ?? []) as R[]).map((d) => ({ kind: d.kind, role: d.role ?? "", summary: en(d.summary), maker: en(d.maker), model: en(d.model), client_or_site: en(d.client_or_site), ...q(d.quote, d.quote_en), source_url: site(d.source_url), page_date: en(d.page_date) })),
    ...br.filter((x) => ["drones", "counter_drone", "autonomous_drones"].includes(x.kind)).map((x) => ({ kind: x.kind, role: "", summary: en(x.found), maker: en(x.maker), model: en(x.model), client_or_site: en(x.client_or_site), ...q(x.quote, x.quote_en), source_url: site(x.url), page_date: en(x.page_date) })),
  ];
  const partners = [
    ...((r?.partners ?? []) as R[]).map((p) => ({ partner: p.partner, relation: en(p.relation), ...q(p.quote), source_url: site(p.source_url), page_date: en(p.page_date) })),
    ...br.filter((x) => x.kind === "partner" || (x.partner && x.kind !== "nothing")).map((x) => ({ partner: x.partner, relation: en(x.found), ...q(x.quote, x.quote_en), source_url: site(x.url), page_date: en(x.page_date) })),
  ].filter((p) => p.partner);

  // revenue: research, browser pass and the account's own facts, newest year first, company before group
  const revenues = [
    ...((r?.revenue ?? []) as R[]).filter((x) => x.amount).map((x) => ({ amount: Number(x.amount), currency: x.currency || "EUR", year: x.fiscal_year ?? null, scope: x.scope === "group" ? "group" : "company", basis: x.basis, ...q(x.quote), source_url: site(x.source_url), note: en(x.note) })),
    ...br.filter((x) => x.revenue?.amount || (x.kind === "revenue" && x.amount)).map((x) => { const v = x.revenue ?? x; return { amount: Number(v.amount), currency: v.currency || "EUR", year: v.fiscal_year ?? null, scope: v.scope === "group" ? "group" : "company", basis: v.basis, ...q(x.quote, x.quote_en), source_url: site(x.url), note: en(v.note ?? x.quote_note) }; }),
    ...mine.filter((c) => c.claim_type === "company_revenue" && c.value?.amount).map((c) => { const e = evidence.get(c.id); return { amount: Number(c.value.amount), currency: c.value.currency || "EUR", year: c.value.fiscal_year ?? null, scope: c.value.scope === "group" ? "group" : "company", basis: c.value.basis, ...q(e?.quote, e?.quote_translation), source_url: site(e?.source_item?.url), note: "Fact in the app" }; }),
  ].filter((x) => x.amount > 0 && ["filing", "annual_report", "ranking", "press"].includes(x.basis));
  // The headline figure: the account's own scope first (a group's group figure, a company's company figure), then the
  // newest year, then the strongest source. A figure with no year still beats another scope's dated one.
  const wantScope = a.kind === "parent_body" ? "group" : "company";
  const BASIS_RANK: Record<string, number> = { filing: 0, annual_report: 1, press: 2, ranking: 3 };
  revenues.sort((x, y) => (x.scope === wantScope ? 0 : 1) - (y.scope === wantScope ? 0 : 1) || (y.year ?? 0) - (x.year ?? 0) || (BASIS_RANK[x.basis] ?? 4) - (BASIS_RANK[y.basis] ?? 4));
  const top = revenues[0];

  const dji = r?.dji_dock === "yes" || docks.some((d) => /dji/i.test(d.maker ?? ""));
  const posts = ((li?.drone_posts ?? []) as R[]).map((p) => ({ author: p.author, date_shown: en(p.date_shown), about: p.about, ...q(p.quote), post_url: site(p.post_url) }));
  const realDrones = drones.filter((d) => d.role !== "writes_about");
  const level = dji ? "dji"
    : docks.some((d) => d.role !== "writes_about") || services.has("docked_drones") ? "dock"
    : realDrones.length || posts.length || services.has("drones") || services.has("autonomous_drones") ? "drone"
    : drones.length ? "mention" : "none";
  const liUrl = (li?.linkedin?.match !== "none" && li?.linkedin?.url) || r?.linkedin?.url || br.find((x) => typeof x.linkedin === "string" && /linkedin\.com\/company\//.test(x.linkedin))?.linkedin || null;
  const pages = (r?.pages_read ?? []) as R[];
  const flyt = !!r?.uses_flytbase;

  return {
    source: SOURCE,
    researched_on: RESEARCHED_ON,
    summary: en(r?.summary) || null,
    website: site(r?.website?.url) || null,
    linkedin_url: liUrl,
    drone_evidence: level,
    dji_dock: r?.dji_dock ?? (dji ? "yes" : null),
    uses_flytbase: flyt,
    partners: [...new Set(partners.map((p) => p.partner))],
    revenue: top ? { amount: top.amount, currency: top.currency, year: top.year, scope: top.scope, basis: top.basis, source_url: top.source_url || null } : {},
    record: {
      docks,
      drone_operations: drones,
      software: ((r?.software ?? []) as R[]).map((s) => ({ name: en(s.name), ...q(s.quote), source_url: site(s.source_url) })),
      partners,
      other_drone_suppliers: ((r?.other_drone_suppliers ?? []) as R[]).map((s) => ({ name: en(s.name), relation: en(s.relation), ...q(s.quote), source_url: site(s.source_url) })),
      revenue: revenues,
      employees: r?.employees?.value ? { value: en(r.employees.value), source_url: site(r.employees.source_url) } : null,
      structure: {
        parent: r?.structure?.parent?.name ? { name: en(r.structure.parent.name), source_url: site(r.structure.parent.source_url) } : null,
        regional_bodies: ((r?.structure?.regional_bodies ?? []) as R[]).map((x) => ({ name: en(x.name), place: en(x.place), source_url: site(x.source_url) })),
      },
      linkedin: liUrl ? { url: liUrl, page_name: en(li?.linkedin?.page_name), location: en(li?.linkedin?.location), followers: li?.linkedin?.followers ?? null, found_via: li?.linkedin?.url ? "LinkedIn search in the browser" : en(r?.linkedin?.found_via) } : null,
      linkedin_posts: posts,
      browser_checks: br.filter((b) => b.found).map((b) => ({ url: site(b.url), found: en(b.found), ...q(b.quote, b.quote_en) })),
      pages_checked: { opened: pages.length, read: pages.filter((p) => p.result === "ok").length, websites: [...new Set(pages.map((p) => { try { return new URL(p.url).hostname.replace(/^www\./, ""); } catch { return ""; } }).filter(Boolean))] },
      gaps: en(r?.gaps) || null,
      crm_known: r?.crm_known ?? [],
    },
  };
}

const rows = accounts.map((a) => ({ a, data: build(a) })).filter((x) => x.data);
const tally = (k: string) => rows.reduce((m: R, x) => ((m[x.data![k]] = (m[x.data![k]] ?? 0) + 1), m), {});
console.log(`${WRITE ? "WRITE" : "DRY RUN"}: ${accounts.length} SSP accounts, ${rows.length} with research`);
console.log("drone evidence:", tally("drone_evidence"), "| revenue:", rows.filter((x) => x.data!.revenue.amount).length, "| LinkedIn:", rows.filter((x) => x.data!.linkedin_url).length, "| partners:", rows.filter((x) => x.data!.partners.length || x.data!.uses_flytbase).length);
if (!WRITE) {
  const s = rows.find((x) => x.data!.drone_evidence === "dji");
  console.log("sample:", s?.a.canonical_name, JSON.stringify(s?.data).slice(0, 900));
  process.exit(0);
}
let ok = 0;
const failed: string[] = [];
for (const { a, data } of rows) {
  const { error } = await db.rpc("upsert_account_research", { p_account_id: a.id, p_data: data });
  if (error) failed.push(`${a.canonical_name}: ${error.message}`);
  else ok++;
}
console.log(`written ${ok} of ${rows.length}${failed.length ? `; failed ${failed.length}:\n  ${failed.join("\n  ")}` : ""}`);
process.exit(failed.length ? 1 : 0);
