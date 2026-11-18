/**
 * V7-5 (S-local-31): turns the country research files into country_fact and
 * framework PROPOSALS (never accepted). Every proposal carries a saved page
 * (source_item) and a quote that is on that page's saved text (the app's
 * checkQuote). A fact with no page, or whose words cannot be found on any of
 * its pages, is skipped and listed.
 *
 * Inputs:
 *   docs/research/be/country-map.md, docs/research/no/country-map.md (sections A basics,
 *     C who decides, E procurement / money bands / thresholds, F flight rules; BE F.11 Chinese drones)
 *   docs/research/no/thresholds.json (money bands with exact quotes)
 *   docs/research/europe-report/china.json (rules on Chinese drones, every country)
 *   docs/research/europe-report/market.json (who decides, how to buy, thresholds, buying window, frameworks)
 *
 * Run (dev only):
 *   npx tsx --env-file=.env.local scripts/research/load-country-facts.ts --dry [--out <file.json>]
 *   npx tsx --env-file=.env.local scripts/research/load-country-facts.ts        (writes, as the DB-test approver)
 * Reads pages with the service role; writes only through propose_country_fact /
 * add_framework signed in as p3-test-approver (captured_via 'import').
 */
import { createHash } from "node:crypto";
import fs from "node:fs";
import path from "node:path";
import { createClient, type SupabaseClient } from "@supabase/supabase-js";
import { checkQuote } from "../../src/modules/extraction/rules/quote-check";
import { findQuoteOnPage } from "../../src/modules/markets/rules/quote-find";
import type { CountryFactSection, RuleLevel } from "../../src/modules/markets/rules/vocab";

const ROOT = path.join(__dirname, "../..");
const args = process.argv.slice(2);
const DRY = args.includes("--dry");
const outIdx = args.indexOf("--out");
const OUT = outIdx >= 0 ? args[outIdx + 1] : undefined;

type Fact = {
  kind: "fact" | "framework";
  country: string;
  section: CountryFactSection;
  label: string;
  fact: string;
  meansForUs?: string | null;
  whoDecides?: string | null;
  ruleLevel?: RuleLevel | null;
  quoted: string[];
  ids: string[]; // 8-hex prefixes or full ids
  from: string;
  framework?: { whoCanBuy: string | null; value: string | null; holders: string | null };
};

const facts: Fact[] = [];
const ID8 = /`([0-9a-f]{8})(?:-[0-9a-f-]{27})?`/g;
const idsIn = (s: string) => [...new Set([...s.matchAll(ID8)].map((m) => m[1] as string))];
const clean = (s: string) =>
  s
    .replace(/`[^`]*`/g, "")
    .replace(/\*\*/g, "")
    .replace(/\(\s*[,;\s]*\)/g, "")
    .replace(/\s+([,.;])/g, "$1")
    .replace(/\s{2,}/g, " ")
    .trim()
    .replace(/[,;:]$/, "")
    .slice(0, 1500);

/* ---------------- country-map.md ---------------- */

function sectionFor(letter: string, label: string, cc: string, heading: string): CountryFactSection | null {
  if (letter === "A") return "basics";
  if (letter === "C") return "approvers";
  if (letter === "E") {
    if (/threshold/i.test(label)) return "thresholds";
    if (/^(below|under|from|\d|€|nok)/i.test(label)) return "money_band";
    return "procurement";
  }
  if (letter === "F") return cc === "BE" && /chinese drones/i.test(heading) ? "chinese_drones" : "flight";
  return null;
}

function loadCountryMap(cc: string) {
  const file = path.join(ROOT, `docs/research/${cc.toLowerCase()}/country-map.md`);
  const lines = fs.readFileSync(file, "utf8").split("\n");
  let letter = "";
  let group = ""; // bold group line or ### heading
  let parent = ""; // label of the enclosing numbered item (for sub-bullets)
  for (const raw of lines) {
    const h2 = raw.match(/^## ([A-Z])\./);
    if (h2) {
      letter = h2[1] as string;
      group = "";
      parent = "";
      continue;
    }
    if (/^## /.test(raw)) {
      letter = "";
      continue;
    }
    if (!["A", "C", "E", "F"].includes(letter)) continue;
    const h3 = raw.match(/^###\s+(.+)/);
    if (h3) {
      group = clean(h3[1] as string);
      continue;
    }
    const groupLine = raw.match(/^\*\*([^*]+?):?\*\*:?\s*$/);
    if (groupLine) {
      group = clean(groupLine[1] as string);
      continue;
    }
    const indent = raw.length - raw.trimStart().length;
    const t = raw.trim();
    let label = "";
    let body = "";
    const table = t.startsWith("|") && !/^\|\s*-/.test(t) ? t.split("|").slice(1, -1).map((c) => c.trim()) : null;
    if (table) {
      if (table.length < 3 || /^(band|level|zone)$/i.test(table[0] ?? "")) continue;
      label = clean(table[0] ?? "");
      body = table.slice(1, -1).join(". ");
      if (/^(level)$/i.test(label)) continue;
    } else {
      const item = t.match(/^(?:[-*]|\d+\.)\s+(.*)$/);
      const top = t.match(/^\*\*([^*]+?)[:.]?\*\*[:.]?\s+(.*)$/);
      const content = item?.[1] ?? (top ? t : null);
      if (!content) continue;
      const bold = content.match(/^\*\*([^*]+?)[:.]?\*\*[:.]?\s*(.*)$/);
      if (bold) {
        label = clean(bold[1] as string);
        body = bold[2] as string;
        if (indent === 0) parent = label;
      } else {
        label = indent > 0 && parent ? parent : group || clean(content).split(/[:;,.]/)[0]?.slice(0, 60) || "Note";
        body = content;
      }
      if (indent === 0 && !bold) parent = "";
    }
    const ids = idsIn(table ? (table[table.length - 1] ?? "") + body : body);
    const text = clean(body);
    if (!text || /not researched yet/i.test(text) || /⚠/.test(body)) continue;
    const section = sectionFor(letter, label, cc, `${parent} ${label}`);
    if (!section) continue;
    if (ids.length === 0) continue; // no page: nothing to quote
    const isBand = section === "money_band";
    facts.push({
      kind: "fact",
      country: cc,
      section,
      label: group && letter === "C" && group !== label ? `${group}: ${label}` : label,
      fact: isBand && table ? clean(table[1] ?? text) : text,
      quoted: [],
      ids,
      from: `${path.basename(path.dirname(file))}/country-map.md §${letter}`,
    });
  }
}

/* ---------------- thresholds.json (NO) ---------------- */

function loadThresholds(cc: string) {
  const file = path.join(ROOT, `docs/research/${cc.toLowerCase()}/thresholds.json`);
  if (!fs.existsSync(file)) return;
  const rows = JSON.parse(fs.readFileSync(file, "utf8")) as Array<Record<string, unknown>>;
  for (const r of rows) {
    const amount = typeof r.amount_nok === "number" ? `NOK ${r.amount_nok.toLocaleString("en-GB")}` : null;
    if (!amount || typeof r.source_item_id !== "string" || typeof r.quote !== "string") continue;
    facts.push({
      kind: "fact",
      country: cc,
      section: "money_band",
      label: `From ${amount} (${String(r.segment_or_body ?? "")})`.replace(" ()", ""),
      fact: clean(`${String(r.procedure ?? "")}${r.publication ? `; publication: ${String(r.publication)}` : ""}${r.law ? ` (${String(r.law)}${r.article ? `, ${String(r.article)}` : ""})` : ""}`),
      quoted: [r.quote],
      ids: [r.source_item_id],
      from: `${cc.toLowerCase()}/thresholds.json`,
    });
  }
}

/* ---------------- europe-report/china.json ---------------- */

function loadChina() {
  const d = JSON.parse(fs.readFileSync(path.join(ROOT, "docs/research/europe-report/china.json"), "utf8")) as { rows: Array<Record<string, unknown>> };
  const LEVELS: Record<string, RuleLevel> = { advice: "advice", review: "review", restriction: "restriction", ban: "ban" };
  for (const r of d.rows) {
    const level = LEVELS[String(r.level)];
    if (!level || typeof r.cc !== "string") continue; // none_found: no rule, no fact
    const ids = Array.isArray(r.source_ids) ? (r.source_ids as string[]) : [];
    facts.push({
      kind: "fact",
      country: r.cc,
      section: "chinese_drones",
      label: level === "ban" ? "Ban" : level[0]!.toUpperCase() + level.slice(1),
      fact: clean(`${String(r.rule ?? "")} ${r.who ? `Who: ${String(r.who)}` : ""}`),
      meansForUs: typeof r.effect === "string" ? clean(r.effect) : null,
      ruleLevel: level,
      quoted: [r.quote_native, r.quote_en].filter((q): q is string => typeof q === "string"),
      ids,
      from: "europe-report/china.json",
    });
  }
}

/* ---------------- europe-report/market.json ---------------- */

function loadMarket() {
  const d = JSON.parse(fs.readFileSync(path.join(ROOT, "docs/research/europe-report/market.json"), "utf8")) as Record<string, Record<string, unknown>>;
  for (const [cc, c] of Object.entries(d)) {
    const countryIds = idsIn(String(c.sources_note ?? "").replace(/\b([0-9a-f]{8})\b/g, "`$1`"));
    const add = (section: CountryFactSection, label: string, text: string, extraIds: string[] = []) => {
      const t = clean(text);
      if (!t) return;
      facts.push({ kind: "fact", country: cc, section, label: clean(label), fact: t, quoted: [], ids: [...new Set([...extraIds, ...countryIds])], from: `europe-report/market.json ${cc}` });
    };
    for (const w of (c.who_decides as Array<{ layer: string; text: string }>) ?? []) add("approvers", w.layer, w.text);
    for (const s of (c.how_to_buy as Array<{ step: string; text: string }>) ?? []) add("procurement", s.step, s.text);
    if (typeof c.thresholds_note === "string") add("thresholds", "Thresholds", c.thresholds_note);
    for (const s of (c.stage_path as Array<{ stage: string; text: string }>) ?? []) add("buying_window", s.stage, s.text);
    for (const f of (c.frameworks as Array<Record<string, unknown>>) ?? []) {
      const ids = Array.isArray(f.source_ids) ? (f.source_ids as string[]) : [];
      if (ids.length === 0) continue;
      facts.push({
        kind: "framework",
        country: cc,
        section: "procurement",
        label: clean(String(f.name ?? "")),
        fact: clean(`${String(f.run_by ?? "")}. ${String(f.covers ?? "")}`),
        quoted: [],
        ids,
        from: `europe-report/market.json ${cc} frameworks`,
        framework: { whoCanBuy: typeof f.used_by === "string" ? clean(f.used_by) : null, value: typeof f.covers === "string" ? clean(f.covers) : null, holders: typeof f.run_by === "string" ? `Run by ${clean(f.run_by)}` : null },
      });
    }
  }
}

/* ---------------- pages and quotes ---------------- */

const url = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
const service = createClient(url, process.env.SUPABASE_SERVICE_ROLE_KEY ?? "", { auth: { persistSession: false } });

const idCache = new Map<string, string | null>();
async function fullId(prefix: string): Promise<string | null> {
  if (/^[0-9a-f-]{36}$/.test(prefix)) return prefix;
  if (idCache.has(prefix)) return idCache.get(prefix) ?? null;
  const { data } = await service
    .from("source_item")
    .select("id")
    .gte("id", `${prefix}-0000-0000-0000-000000000000`)
    .lte("id", `${prefix}-ffff-ffff-ffff-ffffffffffff`)
    .limit(2);
  const id = data && data.length === 1 ? (data[0]!.id as string) : null; // ambiguous prefix: skip
  idCache.set(prefix, id);
  return id;
}

const textCache = new Map<string, string | null>();
async function pageText(id: string): Promise<string | null> {
  if (textCache.has(id)) return textCache.get(id) ?? null;
  const { data: item } = await service.from("source_item").select("snapshot_path").eq("id", id).maybeSingle();
  let text: string | null = null;
  if (item?.snapshot_path) {
    const { data } = await service.storage.from("snapshots").download(item.snapshot_path as string);
    text = data ? await data.text() : null;
  }
  textCache.set(id, text);
  return text;
}

async function approverDb(): Promise<SupabaseClient> {
  const password = `${createHash("sha256").update("secura-p3-db-tests:approver").digest("hex").slice(0, 24)}Aa1!`;
  const db = createClient(url, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? process.env.SUPABASE_ANON_KEY ?? "", { auth: { persistSession: false } });
  const { error } = await db.auth.signInWithPassword({ email: "p3-test-approver@flytbase.com", password });
  if (error) throw error;
  return db;
}

async function main() {
  loadCountryMap("BE");
  loadCountryMap("NO");
  loadThresholds("NO");
  loadChina();
  loadMarket();

  const { data: countries } = await service.from("country").select("iso2");
  const known = new Set((countries ?? []).map((c) => c.iso2 as string));
  const db = DRY ? null : await approverDb();

  const loaded: Array<Fact & { pageId: string; quote: string; how: string; result?: string }> = [];
  const skipped: Array<Fact & { why: string }> = [];
  for (const f of facts) {
    if (!known.has(f.country)) {
      skipped.push({ ...f, why: "country not in the country table" });
      continue;
    }
    let hit: { pageId: string; quote: string; how: string } | null = null;
    let anyPage = false;
    for (const pre of f.ids) {
      const id = await fullId(pre);
      if (!id) continue;
      const text = await pageText(id);
      if (!text) continue;
      anyPage = true;
      const q = findQuoteOnPage(text, { text: `${f.label} ${f.fact} ${f.framework?.value ?? ""}`, quoted: f.quoted }, checkQuote);
      if (q) {
        hit = { pageId: id, quote: q.quote, how: q.how };
        break;
      }
    }
    if (!hit) {
      skipped.push({ ...f, why: anyPage ? "no words on its pages back the fact" : "no saved page found for its ids" });
      continue;
    }
    const row = { ...f, ...hit };
    if (db) {
      const { data, error } =
        f.kind === "framework"
          ? await db.rpc("add_framework", {
              p_country: f.country,
              p_name: f.label,
              p_who_can_buy: f.framework?.whoCanBuy ?? "",
              p_value: f.framework?.value ?? "",
              p_term: "",
              p_holders: f.framework?.holders ?? "",
              p_holder_account_id: null,
              p_source_item_id: hit.pageId,
              p_quote: hit.quote,
              p_captured_via: "import",
            })
          : await db.rpc("propose_country_fact", {
              p_country: f.country,
              p_section: f.section,
              p_label: f.label,
              p_fact: f.fact,
              p_means_for_us: f.meansForUs ?? "",
              p_source_item_id: hit.pageId,
              p_quote: hit.quote,
              p_who_decides: f.whoDecides ?? null,
              p_rule_level: f.ruleLevel ?? null,
              p_covers_police_fire: null,
              p_captured_via: "import",
            });
      loaded.push({ ...row, result: error ? `error: ${error.message}` : `ok ${String(data).slice(0, 8)}` });
    } else {
      loaded.push(row);
    }
  }

  const by = (rows: Fact[]) => {
    const m = new Map<string, number>();
    for (const r of rows) m.set(`${r.country} ${r.kind === "framework" ? "framework" : r.section}`, (m.get(`${r.country} ${r.kind === "framework" ? "framework" : r.section}`) ?? 0) + 1);
    return [...m.entries()].sort().map(([k, n]) => `${k}: ${n}`).join("\n  ");
  };
  console.log(`${DRY ? "DRY RUN: nothing written. " : ""}${facts.length} facts read; ${loaded.length} ${DRY ? "would load" : "loaded as proposals"}; ${skipped.length} skipped.`);
  console.log(`Loaded by country and section:\n  ${by(loaded)}`);
  const errors = loaded.filter((l) => l.result?.startsWith("error"));
  if (errors.length) console.log(`RPC errors (${errors.length}):\n  ${errors.map((e) => `${e.country} ${e.label}: ${e.result}`).join("\n  ")}`);
  console.log(`Skipped (${skipped.length}):`);
  for (const s of skipped) console.log(`  ${s.country} ${s.kind === "framework" ? "framework" : s.section} · ${s.label.slice(0, 60)} · ${s.why} · ${s.from}`);
  if (OUT) fs.writeFileSync(OUT, JSON.stringify({ loaded, skipped }, null, 2));
}

main().catch((err: unknown) => {
  console.error(err);
  process.exit(1);
});
