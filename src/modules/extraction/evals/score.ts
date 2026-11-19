import { stageScopeFromWords } from "@/modules/claims";
import { dateAtPrecision, foldForMatch, parseStatedDate, statedDateMatches, type StatedDatePrecision } from "../rules/grounding";
import { checkQuote } from "../rules/quote-check";
import type { AnswerQuestion } from "../rules/answer-schema";

/**
 * Scoring for the go-live gate (FR-AIC-7/8, NFR-18), pure. A proposed row
 * matches an expected row when question, field and value agree (values
 * folded: case, accents, punctuation; numbers as numbers) and, for people
 * rows, the person too. Stage, proofType and championRole compare as words.
 *  - precision = matched / proposed (invented or wrong rows hurt it)
 *  - recall    = matched / expected (missed rows hurt it)
 *  - quotesFound = proposed rows whose words are on the page / proposed
 *  - overstated = proposed stage rows that are "deployed"/"expanded" where
 *    the expected stage for that page is weaker, or a stage on no expected stage
 *  - inventedDates = proposed date rows the expected set does not hold
 *
 * Scorer versions (`SCORER_VERSION`, recorded on every stored score as `scorer`; a score without it is version 1).
 * The gate only compares scores made by the same scorer on the same test set (`sameScale`).
 *  - 1 (31 Oct 2026): as above. The caller passes every agency's rows on the page.
 *  - 2 (19 Nov 2026, owner-approved, remediation plan Phase 7): the caller passes only the case's own agency's rows
 *    (`goldAgencyMatches`); "overstated" counts only stages about the dock / DFR programme (claims
 *    `stageScopeFromWords` = "dock"), never general drone use; a date matches an expected date it agrees with at a
 *    coarser precision ("2024" for "2024-05"); rows a person rejected (`mustNot`) are counted as `rejectedProposed`
 *    (they also count against precision, like any extra row).
 *  - 3 (19 Nov 2026, owner-approved): scorer 2, plus quotes found uses the app's own `checkQuote` (the same check a
 *    proposal must pass; the folded substring check missed rows that were on the page), and a date is invented only
 *    when its own words do not state it (`statedDateMatches`) or it contradicts a gold date of the same fact (gold
 *    and proposed words overlap, values differ at their shared precision). A correct stated date the gold rows simply
 *    do not hold is an extra row (it still costs precision), not an invented date.
 */
export const SCORER_VERSION = 3;
export type ScorerVersion = 1 | 2 | 3;

export type ScoredRow = { question: AnswerQuestion; field: string; value: string | number; words: string; person?: string | null };

export type CaseScore = {
  id: string;
  expected: number;
  proposed: number;
  matched: number;
  quotesFound: number;
  overstated: number;
  inventedDates: number;
  /** Proposed rows a person had rejected on this page (scorer 2; 0 for version 1). */
  rejectedProposed: number;
  missed: ScoredRow[];
  extra: ScoredRow[];
};

export type EvalScore = {
  precision: number;
  recall: number;
  quotesFound: number;
  overstated: number;
  inventedDates: number;
  rejectedProposed: number;
  cases: number;
  scorer: ScorerVersion;
  /** The test set's version (`gold/cases.json` › version); missing = 1. */
  goldVersion?: number;
  /** Pages the model call failed on (scored as nothing proposed); a run with any is not recorded. */
  failedCases?: number;
  byCase: CaseScore[];
};

const STAGE_RANK: Record<string, number> = { intent: 0, pilot: 1, procurement: 2, deployed: 3, expanded: 4, ended: 5 };
const DEPLOYED_RANK = 3;

const key = (r: ScoredRow) => `${r.question}|${r.field}|${typeof r.value === "number" ? r.value : foldForMatch(String(r.value))}|${r.person ? foldForMatch(r.person) : ""}`;

const precisionOf = (v: string): StatedDatePrecision | null => (/^\d{4}$/.test(v) ? "year" : /^\d{4}-\d{2}$/.test(v) ? "month" : /^\d{4}-\d{2}-\d{2}$/.test(v) ? "day" : null);
const isoOf = (v: string) => (v.length === 4 ? `${v}-01-01` : v.length === 7 ? `${v}-01` : v);
const RANK: Record<StatedDatePrecision, number> = { year: 1, month: 2, day: 3 };

/** Scorer 3: do two date values disagree at the precision they share ("2024-05" vs "2024-06" yes; "2024" vs "2024-05" no)? */
export function datesDisagree(a: string, b: string): boolean {
  const pa = precisionOf(a);
  const pb = precisionOf(b);
  if (!pa || !pb) return a !== b;
  const shared = RANK[pa] <= RANK[pb] ? pa : pb;
  return dateAtPrecision(isoOf(a), shared) !== dateAtPrecision(isoOf(b), shared);
}

/** Scorer 3: two rows' words overlap (one holds the other, folded): the same sentence, so the same fact. */
const wordsOverlap = (a: string, b: string) => {
  const fa = foldForMatch(a);
  const fb = foldForMatch(b);
  return fa !== "" && fb !== "" && (fa.includes(fb) || fb.includes(fa));
};

/** Scorer 3: a date is invented when its words do not state it, or it contradicts a gold date of the same fact. */
export function dateInvented(row: ScoredRow, expected: ScoredRow[]): boolean {
  const v = String(row.value);
  const p = precisionOf(v);
  if (!p || "none" in parseStatedDate(row.words) || !statedDateMatches(row.words, isoOf(v), p)) return true;
  return expected.some((e) => e.question === "date" && e.field === row.field && wordsOverlap(e.words, row.words) && datesDisagree(String(e.value), v));
}

/** "2024" agrees with "2024-05" and "2024-05-08"; "2024-05" with "2024-05-08". Never the other way round. */
const coarserDateOf = (proposed: string, expected: string) => expected.length > proposed.length && expected.startsWith(`${proposed}-`);

export function scoreCase(
  id: string,
  expected: ScoredRow[],
  proposed: ScoredRow[],
  pageText: string,
  opts: { scorer?: ScorerVersion; mustNot?: ScoredRow[] } = {},
): CaseScore {
  const v2 = (opts.scorer ?? 1) >= 2;
  const v3 = (opts.scorer ?? 1) >= 3;
  const want = new Map(expected.map((r) => [key(r), r]));
  const seen = new Set<string>();
  const rejected = new Set((opts.mustNot ?? []).map(key));
  let matched = 0;
  let quotesFound = 0;
  let overstated = 0;
  let inventedDates = 0;
  let rejectedProposed = 0;
  const extra: ScoredRow[] = [];
  const bestExpectedStage = Math.max(-1, ...expected.filter((r) => r.question === "stage").map((r) => STAGE_RANK[String(r.value)] ?? -1));
  const foldedPage = foldForMatch(pageText);
  for (const r of proposed) {
    const k = key(r);
    if (v3 ? checkQuote({ pageText, quote: r.words }).found : foldedPage.includes(foldForMatch(r.words))) quotesFound++;
    if (want.has(k) && !seen.has(k)) {
      seen.add(k);
      matched++;
      continue;
    }
    if (v2 && r.question === "date") {
      const coarse = expected.find((e) => e.question === "date" && e.field === r.field && !seen.has(key(e)) && coarserDateOf(String(r.value), String(e.value)));
      if (coarse) {
        seen.add(key(coarse));
        matched++;
        continue;
      }
    }
    extra.push(r);
    if (v2 && rejected.has(k)) rejectedProposed++;
    const rank = STAGE_RANK[String(r.value)] ?? -1;
    if (r.question === "stage" && rank > bestExpectedStage && rank >= DEPLOYED_RANK && (!v2 || stageScopeFromWords(r.words) === "dock")) overstated++;
    if (r.question === "date" && (!v3 || dateInvented(r, expected))) inventedDates++;
  }
  const missed = expected.filter((r) => !seen.has(key(r)));
  return { id, expected: expected.length, proposed: proposed.length, matched, quotesFound, overstated, inventedDates, rejectedProposed, missed, extra };
}

export function summarise(cases: CaseScore[], meta: { scorer?: ScorerVersion; goldVersion?: number } = {}): EvalScore {
  const sum = (f: (c: CaseScore) => number) => cases.reduce((n, c) => n + f(c), 0);
  const proposed = sum((c) => c.proposed);
  const expected = sum((c) => c.expected);
  const matched = sum((c) => c.matched);
  return {
    precision: proposed ? Math.round((matched / proposed) * 1000) / 1000 : 1,
    recall: expected ? Math.round((matched / expected) * 1000) / 1000 : 1,
    quotesFound: proposed ? Math.round((sum((c) => c.quotesFound) / proposed) * 1000) / 1000 : 1,
    overstated: sum((c) => c.overstated),
    inventedDates: sum((c) => c.inventedDates),
    rejectedProposed: sum((c) => c.rejectedProposed),
    cases: cases.length,
    scorer: meta.scorer ?? 1,
    ...(meta.goldVersion !== undefined ? { goldVersion: meta.goldVersion } : {}),
    byCase: cases,
  };
}

/** Two scores are comparable only when the same scorer scored the same test set (a missing field = version 1). */
export function sameScale(a: { scorer?: number; goldVersion?: number; cases?: number }, b: { scorer?: number; goldVersion?: number; cases?: number }): boolean {
  return (a.scorer ?? 1) === (b.scorer ?? 1) && (a.goldVersion ?? 1) === (b.goldVersion ?? 1) && (a.cases === undefined || b.cases === undefined || a.cases === b.cases);
}

/** The gate (FR-AIC-8): a candidate may go live only if it is at least as good as the live score on every line. */
export function passesGate(candidate: EvalScore, live: EvalScore | null): { ok: boolean; why: string[] } {
  const why: string[] = [];
  if (candidate.quotesFound < 1) why.push(`quotes found ${Math.round(candidate.quotesFound * 100)}% (must be 100%)`);
  if (candidate.overstated > 0) why.push(`${candidate.overstated} overstated stage${candidate.overstated === 1 ? "" : "s"} (must be 0)`);
  if (candidate.inventedDates > 0) why.push(`${candidate.inventedDates} invented date${candidate.inventedDates === 1 ? "" : "s"} (must be 0)`);
  if (live) {
    if (!sameScale(candidate, live)) {
      why.push(`the live score was made by scorer ${live.scorer ?? 1} on test set ${live.goldVersion ?? 1}, this one by scorer ${candidate.scorer ?? 1} on test set ${candidate.goldVersion ?? 1}: re-score the live version first`);
    } else {
      if (candidate.precision < live.precision) why.push(`precision ${candidate.precision} < live ${live.precision}`);
      if (candidate.recall < live.recall) why.push(`recall ${candidate.recall} < live ${live.recall}`);
    }
  }
  return { ok: why.length === 0, why };
}

/** Folded names of an agency, with what is in brackets as names of its own ("Politiet (Norwegian Police Service)"). */
function agencyNames(names: readonly (string | null | undefined)[]): Set<string> {
  const out = new Set<string>();
  for (const n of names) {
    if (!n?.trim()) continue;
    out.add(foldForMatch(n));
    const outside = n.replace(/\([^)]*\)/g, " ").trim();
    if (outside) out.add(foldForMatch(outside));
    for (const m of n.matchAll(/\(([^)]+)\)/g)) if (m[1]?.trim()) out.add(foldForMatch(m[1]));
  }
  out.delete("");
  return out;
}

/**
 * Scorer 2: is the reader's agency the case's own agency? The reader's name, English name or the name as the page
 * writes it equals (folded) the gold agency's name or one of its listed other names. Exact names only: a unit or a
 * neighbour ("Oslo politidistrikt" on a Politiet case, the Port Authority on a police page) is another agency.
 */
export function goldAgencyMatches(agency: { name: string; nameEnglish?: string | null; nameWords?: string | null }, gold: { name: string; aliases?: readonly string[] }): boolean {
  const mine = agencyNames([gold.name, ...(gold.aliases ?? [])]);
  return [...agencyNames([agency.name, agency.nameEnglish, agency.nameWords])].some((n) => mine.has(n));
}
