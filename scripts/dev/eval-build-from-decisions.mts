/**
 * Grows the reader's test set from recorded review decisions (remediation plan Phase 7, owner-approved 19 Nov 2026).
 * READ-ONLY on the database (plain reads with the service role); writes only the test-set files.
 *
 *   npx tsx --env-file=.env.local --import ./scripts/seed/real/register.mjs scripts/dev/eval-build-from-decisions.mts \
 *     [--target 103] [--per-question 20] [--per-country 6] [--max-chars 30000] [--dry]
 *
 * Source: src/modules/extraction/evals/decisions/<cc>.json (the 8,520 decisions of the 1–13 Nov review, written by
 * scripts/dev/eval-from-decisions.mts). One case per (page, account) with at least one ACCEPTED row:
 *  - expected = the accepted rows with a plain value (string or number; a person row carries the person's name);
 *  - mustNot  = the rejected rows on that page for that account (proposing them again is counted, scorer 2);
 *  - edited and "left" rows are neither (the person's value lives on the fact; "left" is a weak label).
 * Every row's words must be on the saved page (folded), or the row is left out; a case with no expected row left is
 * dropped. Pages already in the test set are skipped. The 17 audited cases are kept as they are.
 * Balance: pages are picked round-robin over questions (dock, money, people, date, stage: the rarest first) and
 * countries, at most --per-country pages per country, until every question has --per-question pages and the total is
 * --target. The order inside each pool is a stable hash of the page id, so a re-run picks the same pages.
 * Bumps cases.json `version` (the test set changed: scores from before do not compare, see evals/score.ts).
 */
import fs from "node:fs";
import path from "node:path";
import { foldForMatch } from "../../src/modules/extraction/rules/grounding";
import type { DecisionCase, DecisionFile } from "../../src/modules/extraction/evals/decisions-score";
import { loadEnv, serviceClient } from "../seed/lib";

const arg = (n: string, d: string) => {
  const i = process.argv.indexOf(`--${n}`);
  return i >= 0 ? (process.argv[i + 1] ?? d) : d;
};
const target = Number(arg("target", "103"));
const perQuestion = Number(arg("per-question", "20"));
const perCountry = Number(arg("per-country", "6"));
const maxChars = Number(arg("max-chars", "30000"));
const dry = process.argv.includes("--dry");

const ROOT = process.cwd();
const DEC = path.join(ROOT, "src", "modules", "extraction", "evals", "decisions");
const GOLD = path.join(ROOT, "src", "modules", "extraction", "evals", "gold");
const QUESTIONS = ["dock", "money", "people", "date", "stage"] as const;
type Q = (typeof QUESTIONS)[number];

type Row = { question: Q; field: string; value: string | number; words: string; person: string | null };
type Candidate = { key: string; country: string; pageId: string; url: string; accountId: string; accepted: DecisionCase[]; rejected: DecisionCase[]; questions: Set<Q> };

const hash = (s: string) => {
  let h = 2166136261;
  for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0;
  return h;
};

const db = serviceClient(loadEnv());

// 1. Candidates from the decision files.
const byKey = new Map<string, Candidate>();
for (const f of fs.readdirSync(DEC).filter((f) => /^[a-z]{2}\.json$/.test(f)).sort()) {
  const file = JSON.parse(fs.readFileSync(path.join(DEC, f), "utf8")) as DecisionFile;
  for (const c of file.cases) {
    if (!c.page || !c.accountId || (c.outcome !== "accepted" && c.outcome !== "rejected")) continue;
    if (typeof c.value !== "string" && typeof c.value !== "number") continue;
    const key = `${c.page.id}|${c.accountId}`;
    const cand = byKey.get(key) ?? { key, country: file.country, pageId: c.page.id, url: c.page.url, accountId: c.accountId, accepted: [], rejected: [], questions: new Set<Q>() };
    if (c.outcome === "accepted") {
      cand.accepted.push(c);
      cand.questions.add(c.question as Q);
    } else cand.rejected.push(c);
    byKey.set(key, cand);
  }
}
const gold = JSON.parse(fs.readFileSync(path.join(GOLD, "cases.json"), "utf8")) as { version: number; note?: string; cases: { id: string; url: string; source?: string }[] };
const goldUrls = new Set(gold.cases.map((c) => c.url));
const pool = [...byKey.values()].filter((c) => c.accepted.length > 0 && !goldUrls.has(c.url)).sort((a, b) => hash(a.key) - hash(b.key));
console.log(`${byKey.size} page × account pairs with decisions; ${pool.length} with an accepted row and not in the test set yet.`);

// 2. Page text, names and people, fetched lazily (only for pages we look at).
const textCache = new Map<string, { text: string; hash: string } | null>();
async function pageText(id: string) {
  if (textCache.has(id)) return textCache.get(id) ?? null;
  const { data: item, error } = await db.from("source_item").select("id, content_hash, snapshot_path").eq("id", id).maybeSingle();
  if (error) throw new Error(`source_item ${id}: ${error.message}`);
  let out: { text: string; hash: string } | null = null;
  if (item?.snapshot_path) {
    const { data: blob, error: dlErr } = await db.storage.from("snapshots").download(item.snapshot_path);
    if (dlErr) console.log(`  saved text of ${id} not readable: ${dlErr.message}`);
    if (blob) {
      const text = await blob.text();
      if (text.length <= maxChars && text.trim().length > 200) out = { text, hash: item.content_hash.slice(0, 12) };
    }
  }
  textCache.set(id, out);
  return out;
}
async function accountNames(id: string) {
  const [{ data: a, error: aErr }, { data: al, error: alErr }] = await Promise.all([
    db.from("account").select("canonical_name, native_name, country_code").eq("id", id).maybeSingle(),
    db.from("account_alias").select("alias").eq("account_id", id).limit(30),
  ]);
  if (aErr || alErr) throw new Error(`account ${id}: ${(aErr ?? alErr)?.message}`);
  if (!a) return null;
  const aliases = [...new Set([a.native_name, ...(al ?? []).map((r) => r.alias)].filter((n): n is string => !!n && n !== a.canonical_name))];
  return { name: a.canonical_name, country: a.country_code ?? "", aliases };
}
const personCache = new Map<string, string | null>();
async function personName(id: string | null) {
  if (!id) return null;
  if (!personCache.has(id)) {
    const { data, error } = await db.from("person").select("full_name").eq("id", id).maybeSingle();
    if (error) throw new Error(`person ${id}: ${error.message}`);
    personCache.set(id, data?.full_name ?? null);
  }
  return personCache.get(id) ?? null;
}

async function toRows(cases: DecisionCase[], folded: string): Promise<Row[]> {
  const rows: Row[] = [];
  const seen = new Set<string>();
  for (const c of cases) {
    if (!folded.includes(foldForMatch(c.words))) continue;
    const person = c.question === "people" ? await personName(c.personId) : null;
    if (c.question === "people" && !person) continue;
    const row: Row = { question: c.question as Q, field: c.field, value: c.value as string | number, words: c.words, person };
    const k = `${row.question}|${row.field}|${String(row.value)}|${row.person ?? ""}`;
    if (seen.has(k)) continue;
    seen.add(k);
    rows.push(row);
  }
  return rows;
}

// 3. Balanced pick.
type Built = { cand: Candidate; kase: Record<string, unknown>; text: string; file: string; questions: Set<Q> };
const picked: Built[] = [];
const usedPages = new Set<string>();
const perCountryCount = new Map<string, number>();
const qCount = new Map<Q, number>(QUESTIONS.map((q) => [q, 0]));
const tried = new Set<string>();

async function build(cand: Candidate): Promise<Built | null> {
  tried.add(cand.key);
  const page = await pageText(cand.pageId);
  if (!page) return null;
  const folded = foldForMatch(page.text);
  const expected = await toRows(cand.accepted, folded);
  if (expected.length === 0) return null;
  const mustNot = await toRows(cand.rejected, folded);
  const names = await accountNames(cand.accountId);
  if (!names) return null;
  const questions = new Set(expected.map((e) => e.question));
  return {
    cand,
    text: page.text,
    file: `pages/${page.hash}.txt`,
    questions,
    kase: {
      id: `${names.name}|${page.hash}`,
      url: cand.url,
      page: `pages/${page.hash}.txt`,
      agency: { name: names.name, country: names.country || cand.country, aliases: names.aliases },
      people: [...new Set(expected.map((e) => e.person).filter((p): p is string => !!p))],
      expected,
      ...(mustNot.length ? { mustNot } : {}),
      audited: "2026-11-19, from review decisions 1–13 Nov 2026 (reviewer p3-test-approver; owner to spot-check)",
      source: "decisions",
    },
  };
}

const need = (q: Q) => (qCount.get(q) ?? 0) < perQuestion;
for (let round = 0; picked.length < target && round < 400; round++) {
  // The question furthest from its target first; once all are met, the rarest overall.
  const order = [...QUESTIONS].sort((a, b) => (qCount.get(a) ?? 0) - (qCount.get(b) ?? 0));
  const q = order.find(need) ?? order[0];
  if (!q) break;
  // Countries with the fewest picks first, so every country gets a turn;
  const next = pool
    .filter((c) => !tried.has(c.key) && !usedPages.has(c.pageId) && c.questions.has(q) && (perCountryCount.get(c.country) ?? 0) < perCountry)
    // then pages with a rejected row (so the set also holds what must not be proposed).
    .sort((a, b) => (perCountryCount.get(a.country) ?? 0) - (perCountryCount.get(b.country) ?? 0) || Number(b.rejected.length > 0) - Number(a.rejected.length > 0))[0];
  if (!next) {
    if (!order.some((x) => need(x) && x !== q)) {
      // Nothing left for this question: relax the country cap once.
      const any = pool.find((c) => !tried.has(c.key) && !usedPages.has(c.pageId) && (perCountryCount.get(c.country) ?? 0) < perCountry * 2);
      if (!any) break;
      const b = await build(any);
      if (b) add(b);
      continue;
    }
    qCount.set(q, perQuestion); // give up on this question
    continue;
  }
  const b = await build(next);
  if (b) add(b);
}
function add(b: Built) {
  picked.push(b);
  usedPages.add(b.cand.pageId);
  perCountryCount.set(b.cand.country, (perCountryCount.get(b.cand.country) ?? 0) + 1);
  for (const q of b.questions) qCount.set(q, (qCount.get(q) ?? 0) + 1);
}

// 4. Report and write.
const rowsBy = (k: "expected" | "mustNot") => {
  const out: Record<string, number> = {};
  for (const p of picked) for (const r of (p.kase[k] as Row[] | undefined) ?? []) out[r.question] = (out[r.question] ?? 0) + 1;
  return out;
};
const report = {
  builtAt: new Date().toISOString(),
  params: { target, perQuestion, perCountry, maxChars },
  pages: picked.length,
  pagesPerQuestion: Object.fromEntries(qCount),
  pagesPerCountry: Object.fromEntries([...perCountryCount].sort()),
  expectedRows: rowsBy("expected"),
  mustNotRows: rowsBy("mustNot"),
  cases: picked.map((p) => ({ id: p.kase.id, country: p.cand.country, questions: [...p.questions], expected: (p.kase.expected as Row[]).length, mustNot: ((p.kase.mustNot as Row[] | undefined) ?? []).length })),
};
console.log(JSON.stringify({ ...report, cases: undefined }, null, 1));
const logDir = path.join(ROOT, "docs", "research", "logs", "remediation-2026-11-19");
fs.writeFileSync(path.join(logDir, "phase7-test-set-build.json"), `${JSON.stringify(report, null, 1)}\n`);
if (dry) process.exit(0);

for (const p of picked) fs.writeFileSync(path.join(GOLD, p.file), p.text);
const ids = new Set(picked.map((p) => p.kase.id as string));
const out = {
  ...gold,
  version: Math.max(2, gold.version + 1),
  note: `${gold.note ? `${gold.note} ` : ""}Version 2 (19 Nov 2026): + ${picked.length} pages from review decisions (source "decisions"; accepted rows = expected, rejected = mustNot), balanced across countries and questions by scripts/dev/eval-build-from-decisions.mts.`,
  cases: [...gold.cases.filter((c) => !ids.has(c.id)), ...picked.map((p) => p.kase)],
};
fs.writeFileSync(path.join(GOLD, "cases.json"), `${JSON.stringify(out, null, 2)}\n`);
console.log(`Written: ${picked.length} pages, cases.json version ${out.version} with ${out.cases.length} cases.`);
