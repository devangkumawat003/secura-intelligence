import { foldForMatch } from "../rules/grounding";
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
 */
export type ScoredRow = { question: AnswerQuestion; field: string; value: string | number; words: string; person?: string | null };

export type CaseScore = {
  id: string;
  expected: number;
  proposed: number;
  matched: number;
  quotesFound: number;
  overstated: number;
  inventedDates: number;
  missed: ScoredRow[];
  extra: ScoredRow[];
};

export type EvalScore = { precision: number; recall: number; quotesFound: number; overstated: number; inventedDates: number; cases: number; byCase: CaseScore[] };

const STAGE_RANK: Record<string, number> = { intent: 0, pilot: 1, procurement: 2, deployed: 3, expanded: 4, ended: 5 };
const DEPLOYED_RANK = 3;

const key = (r: ScoredRow) => `${r.question}|${r.field}|${typeof r.value === "number" ? r.value : foldForMatch(String(r.value))}|${r.person ? foldForMatch(r.person) : ""}`;

export function scoreCase(id: string, expected: ScoredRow[], proposed: ScoredRow[], pageText: string): CaseScore {
  const want = new Map(expected.map((r) => [key(r), r]));
  const seen = new Set<string>();
  let matched = 0;
  let quotesFound = 0;
  let overstated = 0;
  let inventedDates = 0;
  const extra: ScoredRow[] = [];
  const bestExpectedStage = Math.max(-1, ...expected.filter((r) => r.question === "stage").map((r) => STAGE_RANK[String(r.value)] ?? -1));
  const foldedPage = foldForMatch(pageText);
  for (const r of proposed) {
    const k = key(r);
    if (foldedPage.includes(foldForMatch(r.words))) quotesFound++;
    if (want.has(k) && !seen.has(k)) {
      seen.add(k);
      matched++;
    } else {
      extra.push(r);
      if (r.question === "stage" && (STAGE_RANK[String(r.value)] ?? -1) > bestExpectedStage && (STAGE_RANK[String(r.value)] ?? 0) >= DEPLOYED_RANK) overstated++;
      if (r.question === "date") inventedDates++;
    }
  }
  const missed = expected.filter((r) => !seen.has(key(r)));
  return { id, expected: expected.length, proposed: proposed.length, matched, quotesFound, overstated, inventedDates, missed, extra };
}

export function summarise(cases: CaseScore[]): EvalScore {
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
    cases: cases.length,
    byCase: cases,
  };
}

/** The gate (FR-AIC-8): a candidate may go live only if it is at least as good as the live score on every line. */
export function passesGate(candidate: EvalScore, live: EvalScore | null): { ok: boolean; why: string[] } {
  const why: string[] = [];
  if (candidate.quotesFound < 1) why.push(`quotes found ${Math.round(candidate.quotesFound * 100)}% (must be 100%)`);
  if (candidate.overstated > 0) why.push(`${candidate.overstated} overstated stage${candidate.overstated === 1 ? "" : "s"} (must be 0)`);
  if (candidate.inventedDates > 0) why.push(`${candidate.inventedDates} invented date${candidate.inventedDates === 1 ? "" : "s"} (must be 0)`);
  if (live) {
    if (candidate.precision < live.precision) why.push(`precision ${candidate.precision} < live ${live.precision}`);
    if (candidate.recall < live.recall) why.push(`recall ${candidate.recall} < live ${live.recall}`);
  }
  return { ok: why.length === 0, why };
}
