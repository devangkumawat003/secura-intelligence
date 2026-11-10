/**
 * Second read, step 3 (owner, 4 Nov 2026; plan ~/.claude/plans/okay-so-all-the-wobbly-pancake.md). Pure file work, no
 * database. Checks every finding the one-page reader agents returned against the saved page text, with the app's own
 * rules (FR-SIG-6 quote or nothing, value inside the words, stage words), and keeps only what passes.
 *   npx tsx scripts/research/reread-check.mts <work dir>
 * Reads <work>/results/*.jsonl (one page result per line) and <work>/pages/<id>.txt; writes <work>/checked.jsonl,
 * <work>/dropped.jsonl and <work>/check-summary.json.
 */
import fs from "node:fs";
import path from "node:path";
import { checkQuote, normalizeForMatch } from "@/modules/extraction/rules/quote-check";
import { valueInWords } from "@/modules/extraction/rules/grounding";
import { FUTURE_WORDS } from "@/modules/extraction/rules/answer-check";

const dir = process.argv[2];
if (!dir) throw new Error("usage: reread-check.mts <work dir>");

type Finding = Record<string, unknown> & { topic: string; words: string };
type PageResult = { page_id: string; language?: string; summary?: string; findings: Finding[]; notes?: string };

const results = new Map<string, PageResult>();
for (const f of fs.readdirSync(path.join(dir, "results")).filter((x) => x.endsWith(".jsonl")).sort()) {
  for (const line of fs.readFileSync(path.join(dir, "results", f), "utf8").split("\n")) {
    if (!line.trim()) continue;
    const r = JSON.parse(line) as PageResult;
    results.set(r.page_id, r); // a later wave's read of the same page replaces an earlier one
  }
}

const str = (v: unknown): string | null => (typeof v === "string" && v.trim() ? v.trim() : null);
const onPage = (value: string, page: string) => normalizeForMatch(page).normalized.includes(normalizeForMatch(value).normalized);
const SOFT_TEXT = ["site", "place", "product", "operator"] as const;

const checked: unknown[] = [];
const dropped: unknown[] = [];
const reasons: Record<string, number> = {};
const pagesSummary: unknown[] = [];
for (const [pageId, r] of results) {
  const file = path.join(dir, "pages", `${pageId}.txt`);
  if (!fs.existsSync(file)) { dropped.push({ page_id: pageId, reason: "page_unknown" }); reasons.page_unknown = (reasons.page_unknown ?? 0) + 1; continue; }
  const page = fs.readFileSync(file, "utf8");
  let kept = 0;
  for (const [i, f] of (r.findings ?? []).entries()) {
    // Hard failures drop the finding: the quote is not on the page, or the thing the finding is about (company, event,
    // person, agency) is not shown. A failing detail field (stage, vendor, model, count, date) is removed instead and
    // kept aside in `removed`, so a true "this body uses drones" fact is not lost over one unproven detail.
    const why: string[] = [];
    const warn: string[] = [];
    const removed: Record<string, unknown> = {};
    const strip = (k: string, reason: string) => { removed[k] = f[k]; f[k] = null; warn.push(reason); reasons[reason] = (reasons[reason] ?? 0) + 1; };
    const words = str(f.words) ?? "";
    const q = checkQuote({ pageText: page, quote: words });
    if (!q.found) why.push("words_not_on_page");
    if (words.length > 400) why.push("quote_too_long");
    for (const k of ["company", "event"] as const) { const v = str(f[k]); if (v && !valueInWords("text", v, words)) why.push(`${k}_not_in_words`); }
    const person = str(f.person);
    if (person && !valueInWords("name", person, words)) why.push("person_not_in_words");
    const agency = str(f.agency);
    if (agency && !onPage(agency, page)) why.push("agency_not_on_page");
    for (const k of ["vendor", "model", "date"] as const) {
      const v = str(f[k]);
      if (!v || (k === "vendor" && /^unknown$/i.test(v))) continue;
      if (!valueInWords("text", v, words)) strip(k, `${k}_removed_not_in_words`);
    }
    if (f.topic === "dock" && !str(f.vendor)) f.vendor = "Unknown";
    // A count written as a word ("vier", "deux") is checked as text; digits as a number.
    const count = str(f.count);
    if (count && !(/^\d[\d.,\s]*$/.test(count) ? valueInWords("number", count, words) : valueInWords("text", count, words))) strip("count", "count_removed_not_in_words");
    // The app's FUTURE_WORDS treats "werden"/"wird" as German future; in Dutch "werden ingezet" is past tense ("were used").
    // Found on the pilot (4 Nov 2026); flagged to the owner. Dutch pages skip those two words here.
    const future = (r.language ?? "").startsWith("nl") ? words.replace(/\b(werden|wird)\b/gi, "") : words;
    if ((f.stage === "deployed" || f.stage === "expanded") && FUTURE_WORDS.test(future)) strip("stage", "stage_removed_future_words");
    for (const k of SOFT_TEXT) { const v = str(f[k]); if (v && !onPage(v, page)) warn.push(`${k}_not_on_page`); }
    const row = { page_id: pageId, n: i, ...f, quote_start: q.found ? q.start : null, warnings: warn, removed };
    if (why.length) { dropped.push({ ...row, reasons: why }); why.forEach((w) => (reasons[w] = (reasons[w] ?? 0) + 1)); }
    else { checked.push(row); kept++; }
  }
  pagesSummary.push({ page_id: pageId, summary: r.summary ?? null, language: r.language ?? null, notes: r.notes ?? null, found: (r.findings ?? []).length, kept });
}
fs.writeFileSync(path.join(dir, "checked.jsonl"), checked.map((x) => JSON.stringify(x)).join("\n") + "\n");
fs.writeFileSync(path.join(dir, "dropped.jsonl"), dropped.map((x) => JSON.stringify(x)).join("\n") + "\n");
fs.writeFileSync(path.join(dir, "page-summaries.jsonl"), pagesSummary.map((x) => JSON.stringify(x)).join("\n") + "\n");
const summary = { pagesRead: results.size, findings: checked.length + dropped.length, kept: checked.length, dropped: dropped.length, reasons };
fs.writeFileSync(path.join(dir, "check-summary.json"), JSON.stringify(summary, null, 1));
console.log(summary);
