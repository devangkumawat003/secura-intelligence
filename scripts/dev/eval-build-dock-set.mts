/**
 * Builds the reader's dock test set (remediation 19 Nov 2026): src/modules/extraction/evals/dock/cases.json + pages/,
 * in the gold format (`goldSchema`), scored by `npm run eval -- --gold src/modules/extraction/evals/dock/cases.json
 * --questions dock` (dock rows only; records nothing).
 * READ-ONLY on the database (service role, plain reads); writes only the test-set files and a review listing.
 *
 *   npx tsx --env-file=.env.local --import ./scripts/seed/real/register.mjs scripts/dev/eval-build-dock-set.mts \
 *     [--positive 40] [--negative 30] [--per-country 5] [--max-chars 30000] [--exclude <ids.json>] [--extra <rows.json>] [--dry]
 *
 * Source: every AI dock suggestion saved so far (any status), per page × account, judged by the 19 Nov owner rules as
 * code holds them (`extraction/rules/dock-identity.ts`): a dock fact's words name a dock (dock words in any language,
 * `@/shared/dock-words`; a dock product; a drone installed at a fixed place); a dock aircraft alone (Matrice 3TD,
 * 4TD, 5TD) is not a dock; the model is never a hand-flown drone, another aircraft or a counter-drone system; the
 * maker is never a service company.
 *  - positive case: a page × account with an ACCEPTED dock row that passes those rules. expected = those rows (plus
 *    rows a person adds by hand in --extra after reading the listing); mustNot = every dock row on it that fails
 *    them (rejected, open or accepted before the rules changed).
 *  - negative case: no dock row passes, and the whole page names no dock (`mentionsDock`, installed drones, a dock
 *    product): expected = none; mustNot = the AI's dock rows. Tagged by what the AI took for a dock: a dock aircraft
 *    with no dock words (M4TD), a hand-flown DJI drone, a service company, a drone count, a site, another aircraft or
 *    a counter-drone system, a ground vehicle.
 *  - tender case: a procurement notice for docks (dock words on a tender register page): a tender or plan for docks is
 *    money / stage, not a dock the agency has (reader v6+ rule), so expected = none, mustNot = its dock rows.
 * Balance: countries round-robin (at most --per-country per category), stable hash order.
 */
import fs from "node:fs";
import path from "node:path";
import { jobDb } from "@/modules/collectors/server/db";
import { readSnapshot } from "@/modules/extraction/server";
import { describesInstalledDrone, isDockServiceCompany, productsIn, provesDock } from "@/shared/dock-models";
import { dockProblems } from "@/modules/extraction/rules/dock-identity";
import { mentionsDock } from "@/modules/extraction/rules/dock-words";
import { isTenderRegisterUrl } from "@/modules/extraction/rules/money-guard";
import { foldForMatch } from "@/modules/extraction/rules/grounding";

const args = process.argv.slice(2);
const num = (n: string, d: number) => (args.includes(`--${n}`) ? Number(args[args.indexOf(`--${n}`) + 1]) : d);
const str = (n: string) => (args.includes(`--${n}`) ? args[args.indexOf(`--${n}`) + 1] : undefined);
const nPos = num("positive", 40);
const nNeg = num("negative", 30);
const nTender = num("tender", 8);
const perCountry = num("per-country", 5);
const maxChars = num("max-chars", 30000);
const dry = args.includes("--dry");
const ROOT = process.cwd();
const OUT = path.join(ROOT, "src/modules/extraction/evals/dock");
const GOLD = path.join(ROOT, "src/modules/extraction/evals/gold/cases.json");
const exclude = new Set<string>(str("exclude") ? (JSON.parse(fs.readFileSync(str("exclude")!, "utf8")) as string[]) : []); // safe: flag given
// Extra expected rows a person added after reading the listing: { "<pageId>|<accountId>": [{ field, value, words }] }.
const extra = (str("extra") ? JSON.parse(fs.readFileSync(str("extra")!, "utf8")) : {}) as Record<string, { field: string; value: string; words: string }[]>; // safe: flag given

type Row = { id: string; account_id: string; question: string; field: string; value: unknown; words: string; status: string; group_key: string | null; source_item_id: string };
const db = jobDb();
const rows: Row[] = [];
for (let from = 0; ; from += 1000) {
  const { data, error } = await db.from("research_answer").select("id, account_id, question, field, value, words, status, group_key, source_item_id").eq("origin", "ai").eq("question", "dock").not("account_id", "is", null).order("id").range(from, from + 999);
  if (error) throw new Error(error.message);
  rows.push(...((data ?? []) as Row[]));
  if ((data ?? []).length < 1000) break;
}
const scalar = (v: unknown) => (typeof v === "string" || typeof v === "number" ? v : JSON.stringify(v));
const hash = (s: string) => {
  let h = 2166136261;
  for (const c of s) h = Math.imul(h ^ c.charCodeAt(0), 16777619) >>> 0;
  return h;
};

// Per page × account, the rule on each row (grouped as the reader grouped them).
type Pair = { key: string; pageId: string; accountId: string; rows: Row[]; problems: (string | null)[] };
const pairs = new Map<string, Pair>();
for (const r of rows) {
  const key = `${r.source_item_id}|${r.account_id}`;
  const p = pairs.get(key) ?? { key, pageId: r.source_item_id, accountId: r.account_id, rows: [], problems: [] };
  p.rows.push(r);
  pairs.set(key, p);
}
for (const p of pairs.values()) {
  const probs = dockProblems(p.rows.map((r) => ({ question: "dock" as const, field: r.field, value: scalar(r.value), words: r.words, sourceUrl: "", group: r.group_key ?? undefined })));
  p.problems = probs.map((x) => x?.detail ?? null);
}
const isAccepted = (r: Row) => r.status === "accepted" || r.status === "edited";
const goldUrls = new Set((JSON.parse(fs.readFileSync(GOLD, "utf8")) as { cases: { url: string }[] }).cases.map((c) => c.url));

// Pages, accounts.
const pageIds = [...new Set([...pairs.values()].map((p) => p.pageId))];
const pageMeta = new Map<string, { url: string; title: string | null; snapshot_path: string | null; capture_kind: string | null; language: string | null }>();
for (let i = 0; i < pageIds.length; i += 200) {
  const { data, error } = await db.from("source_item").select("id, url, title, snapshot_path, capture_kind, language").in("id", pageIds.slice(i, i + 200));
  if (error) throw new Error(error.message);
  for (const s of data ?? []) pageMeta.set(s.id, s);
}
const accountIds = [...new Set([...pairs.values()].map((p) => p.accountId))];
const accounts = new Map<string, { name: string; country: string; aliases: string[] }>();
for (let i = 0; i < accountIds.length; i += 200) {
  const chunk = accountIds.slice(i, i + 200);
  const { data: a, error: e1 } = await db.from("account").select("id, canonical_name, native_name, country_code").in("id", chunk);
  if (e1) throw new Error(e1.message);
  const al: { account_id: string; alias: string }[] = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await db.from("account_alias").select("account_id, alias").in("account_id", chunk).order("id").range(from, from + 999);
    if (error) throw new Error(error.message);
    al.push(...(data ?? []));
    if ((data ?? []).length < 1000) break;
  }
  for (const x of a ?? []) {
    const aliases = [...new Set([x.native_name, ...al.filter((y) => y.account_id === x.id).map((y) => y.alias)].filter((n): n is string => !!n && n !== x.canonical_name))].slice(0, 12);
    accounts.set(x.id, { name: x.canonical_name, country: x.country_code ?? "ZZ", aliases });
  }
}
const textCache = new Map<string, string | null>();
async function textOf(pageId: string) {
  if (!textCache.has(pageId)) {
    const m = pageMeta.get(pageId);
    const t = m?.snapshot_path && m.capture_kind !== "image" ? await readSnapshot(db, m.snapshot_path) : null;
    textCache.set(pageId, t && t.length <= maxChars && t.trim().length > 200 ? t : null);
  }
  return textCache.get(pageId) ?? null;
}
const pageNamesDock = (t: string) => mentionsDock(t) || describesInstalledDrone(t) || productsIn(t).some(provesDock);

function negTag(p: Pair): string {
  const fieldVal = p.rows.map((r) => [r.field, String(scalar(r.value)), r.words] as const);
  if (fieldVal.some(([f, v]) => f === "vendor" && isDockServiceCompany(v))) return "service company as maker";
  if (fieldVal.some(([, v, w]) => /\b(UGV|UTV)\b/i.test(v) || /\b(UGV|UTV)\b/.test(w))) return "ground vehicle";
  const prods = fieldVal.flatMap(([f, v, w]) => [...(f === "model" ? productsIn(v) : []), ...productsIn(w)]);
  if (prods.some((x) => x.kind === "dji_dock_aircraft")) return "dock aircraft, no dock words";
  if (prods.some((x) => x.kind === "dji_drone")) return "hand-flown DJI drone";
  if (prods.some((x) => x.kind === "counter_drone" || x.kind === "other_aircraft")) return "other aircraft or counter-drone";
  if (fieldVal.some(([f]) => f === "count")) return "drone count as dock count";
  if (fieldVal.some(([f]) => f === "site")) return "site with no dock";
  return "maker or model, no dock";
}

type Built = { cat: "positive" | "negative" | "tender"; tag: string; pair: Pair; text: string; kase: Record<string, unknown> };
const built: Built[] = [];
const countBy = new Map<string, number>();
const order = [...pairs.values()].filter((p) => !exclude.has(p.key) && !goldUrls.has(pageMeta.get(p.pageId)?.url ?? "")).sort((a, b) => hash(a.key) - hash(b.key));
const usedPages = new Set<string>();
const rowOf = (r: Row) => ({ question: "dock" as const, field: r.field, value: scalar(r.value) as string | number, words: r.words, person: null });
const dedupe = <T extends { field: string; value: string | number }>(xs: T[]) => [...new Map(xs.map((x) => [`${x.field}|${foldForMatch(String(x.value))}`, x])).values()];

async function consider(p: Pair, cat: Built["cat"], tag: string, cap: number) {
  const acc = accounts.get(p.accountId);
  const meta = pageMeta.get(p.pageId);
  if (!acc || !meta || usedPages.has(p.pageId)) return false;
  const ck = `${cat}|${acc.country}`;
  if ((countBy.get(ck) ?? 0) >= perCountry || built.filter((b) => b.cat === cat).length >= cap) return false;
  const text = await textOf(p.pageId);
  if (!text) return false;
  const folded = foldForMatch(text);
  const onPage = (w: string) => folded.includes(foldForMatch(w));
  let expected: ReturnType<typeof rowOf>[] = [];
  if (cat === "positive") {
    expected = dedupe([...p.rows.filter((r, i) => isAccepted(r) && !p.problems[i]).map(rowOf), ...(extra[p.key] ?? []).map((e) => ({ question: "dock" as const, field: e.field, value: e.value, words: e.words, person: null }))]).filter((r) => onPage(r.words));
    if (!expected.length) return false;
  } else {
    if (pageNamesDock(text) !== (cat === "tender")) return false;
  }
  const mustNot = dedupe(p.rows.filter((_, i) => !!p.problems[i] || cat !== "positive").map(rowOf)).filter((r) => onPage(r.words) && !expected.some((e) => e.field === r.field && foldForMatch(String(e.value)) === foldForMatch(String(r.value))));
  if (cat !== "positive" && !mustNot.length) return false;
  const h = (await import("node:crypto")).createHash("sha256").update(text).digest("hex").slice(0, 12);
  built.push({
    cat,
    tag,
    pair: p,
    text,
    kase: {
      id: `${acc.name}|${h}`,
      url: meta.url,
      page: `pages/${h}.txt`,
      agency: { name: acc.name, country: acc.country, aliases: acc.aliases },
      people: [],
      expected,
      ...(mustNot.length ? { mustNot } : {}),
      audited: `2026-11-19, dock set (${cat}: ${tag}); accepted dock rows passing the 19 Nov rules = expected, rows failing them = mustNot`,
      source: `dock-${cat}`,
    },
  });
  usedPages.add(p.pageId);
  countBy.set(ck, (countBy.get(ck) ?? 0) + 1);
  return true;
}

// Positives first (rarest), then tenders, then negatives round-robin over their tags.
for (const p of order) {
  if (built.filter((b) => b.cat === "positive").length >= nPos) break;
  if (!p.rows.some((r, i) => isAccepted(r) && !p.problems[i])) continue;
  const words = p.rows.map((r) => r.words).join(" ");
  const tag = productsIn(words).some((x) => provesDock(x) && /dji/i.test(x.maker)) ? "DJI dock named" : /dock/i.test(words) ? "dock word" : "other dock words";
  await consider(p, "positive", tag, nPos);
}
for (const p of order) {
  if (built.filter((b) => b.cat === "tender").length >= nTender) break;
  const meta = pageMeta.get(p.pageId);
  if (!meta || !isTenderRegisterUrl(meta.url) || p.rows.some((r, i) => isAccepted(r) && !p.problems[i])) continue;
  await consider(p, "tender", "tender for docks", nTender);
}
const negPool = order.filter((p) => p.rows.every((r, i) => !(isAccepted(r) && !p.problems[i])) && p.problems.some((x) => !!x));
const byTag = new Map<string, Pair[]>();
for (const p of negPool) byTag.set(negTag(p), [...(byTag.get(negTag(p)) ?? []), p]);
for (let round = 0; built.filter((b) => b.cat === "negative").length < nNeg && round < 200; round++) {
  let moved = false;
  for (const [tag, list] of byTag) {
    while (list.length) {
      const p = list.shift()!; // safe: length checked
      if (await consider(p, "negative", tag, nNeg)) {
        moved = true;
        break;
      }
    }
  }
  if (!moved) break;
}

const listing = built
  .map((b) => {
    const acc = accounts.get(b.pair.accountId)!; // safe: built only with a known account
    const lines = b.pair.rows.map((r, i) => `    ${r.status.padEnd(8)} ${b.pair.problems[i] ? "FAIL" : "pass"} ${r.field}=${String(scalar(r.value)).slice(0, 50)} | ${r.words.replace(/\s+/g, " ").slice(0, 160)}`);
    return [`${b.cat} · ${b.tag} · ${acc.country} · ${acc.name} · ${b.pair.key}`, `  ${pageMeta.get(b.pair.pageId)?.url}`, ...lines].join("\n");
  })
  .join("\n");
fs.mkdirSync(OUT, { recursive: true });
const tally = (cat: string) => Object.fromEntries([...new Set(built.filter((b) => b.cat === cat).map((b) => b.tag))].map((t) => [t, built.filter((b) => b.cat === cat && b.tag === t).length]));
const countries = Object.fromEntries([...new Set(built.map((b) => accounts.get(b.pair.accountId)!.country))].sort().map((c) => [c, built.filter((b) => accounts.get(b.pair.accountId)!.country === c).length])); // safe: known accounts
const summary = { pages: built.length, positive: tally("positive"), tender: tally("tender"), negative: tally("negative"), countries, expectedRows: built.reduce((n, b) => n + (b.kase.expected as unknown[]).length, 0), mustNotRows: built.reduce((n, b) => n + ((b.kase.mustNot as unknown[] | undefined) ?? []).length, 0) };
console.log(JSON.stringify(summary, null, 1));
fs.writeFileSync(path.join(OUT, "build-listing.txt"), `${listing}\n`);
if (dry) process.exit(0);
fs.mkdirSync(path.join(OUT, "pages"), { recursive: true });
for (const b of built) fs.writeFileSync(path.join(OUT, String(b.kase.page)), b.text);
const set = {
  version: 1,
  note: "Dock test set v1 (19 Nov 2026): dock rows only. Positive pages: accepted dock rows that pass the 19 Nov owner rules (dock words needed; a dock aircraft alone is not a dock; the model is never a drone; a service company is never the maker) = expected, failing rows = mustNot. Negative pages name no dock; tender pages are notices for docks (money / stage, not a dock): expected none. Built by scripts/dev/eval-build-dock-set.mts. Score with npm run eval -- --gold src/modules/extraction/evals/dock/cases.json --questions dock.",
  summary,
  cases: built.map((b) => b.kase),
};
fs.writeFileSync(path.join(OUT, "cases.json"), `${JSON.stringify(set, null, 1)}\n`);
console.log(`Written ${built.length} cases to ${path.relative(ROOT, OUT)}/cases.json`);
