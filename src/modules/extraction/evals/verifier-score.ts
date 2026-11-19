/**
 * Second reader (verifier) scoring and go-live gate (FR-AIC-7/8; remediation 19 Nov 2026). Pure.
 *
 * The test set (`evals/verifier/cases.json`) labels each suggestion:
 *  - `rejected`: must not be accepted (Auto-accept preview's wrong would-accepts, the owner's rejections);
 *  - `accepted`: a person accepted it.
 * Flagged = the second reader said Wrong or Not supported. No verdict counts as not flagged (a missing verdict lets
 * nothing through on its own: Auto-accept needs ok on every row, decision 23 / S-local-89).
 *  - flaggedRejected = flagged / rejected rows. Higher is better (wrong suggestions held back).
 *  - flaggedAccepted = flagged / accepted rows. Lower is better (correct suggestions held back).
 *
 * Gate: a candidate beats the live version only on the same test set (`setVersion` and `cases`), when it flags MORE
 * rejected rows and no more accepted rows than the live one plus `VERIFIER_GATE_TOLERANCE` (two points: the run-to-run
 * spread measured on the same prompt, see the 19 Nov report). The same rule is in SQL (`set_prompt_live`, S-local-92).
 */

export const VERIFIER_SCORER_VERSION = 1;
/** Allowed rise in flaggedAccepted (fraction) before a candidate counts as holding back more correct facts. */
export const VERIFIER_GATE_TOLERANCE = 0.02;

export type VerifierLabel = "rejected" | "accepted";
export type VerifierVerdict = "ok" | "wrong" | "not_supported" | "none";
export type VerifierScoredRow = { question: string; label: VerifierLabel; verdict: VerifierVerdict };

export type VerifierCounts = { rejected: number; flaggedRejected: number; accepted: number; flaggedAccepted: number; noVerdict: number };

export type VerifierEvalScore = {
  /** Fractions, 3 decimals. */
  flaggedRejected: number;
  flaggedAccepted: number;
  /** Rows scored (rejected + accepted). */
  cases: number;
  rejected: number;
  accepted: number;
  noVerdict: number;
  setVersion: number;
  scorer: number;
  byQuestion: Record<string, VerifierCounts>;
};

const isFlagged = (v: VerifierVerdict) => v === "wrong" || v === "not_supported";
const frac = (a: number, b: number) => (b ? Math.round((a / b) * 1000) / 1000 : 0);
const empty = (): VerifierCounts => ({ rejected: 0, flaggedRejected: 0, accepted: 0, flaggedAccepted: 0, noVerdict: 0 });

function add(c: VerifierCounts, r: VerifierScoredRow) {
  if (r.verdict === "none") c.noVerdict++;
  if (r.label === "rejected") {
    c.rejected++;
    if (isFlagged(r.verdict)) c.flaggedRejected++;
  } else {
    c.accepted++;
    if (isFlagged(r.verdict)) c.flaggedAccepted++;
  }
}

export function scoreVerifier(rows: readonly VerifierScoredRow[], meta: { setVersion: number }): VerifierEvalScore {
  const total = empty();
  const byQuestion: Record<string, VerifierCounts> = {};
  for (const r of rows) {
    add(total, r);
    add((byQuestion[r.question] ??= empty()), r);
  }
  return {
    flaggedRejected: frac(total.flaggedRejected, total.rejected),
    flaggedAccepted: frac(total.flaggedAccepted, total.accepted),
    cases: total.rejected + total.accepted,
    rejected: total.rejected,
    accepted: total.accepted,
    noVerdict: total.noVerdict,
    setVersion: meta.setVersion,
    scorer: VERIFIER_SCORER_VERSION,
    byQuestion,
  };
}

type Stored = Pick<VerifierEvalScore, "flaggedRejected" | "flaggedAccepted" | "cases" | "setVersion"> & { scorer?: number };

/** A stored verifier score, or null when the JSON is not one (e.g. a version never scored). */
export function parseStoredVerifierScore(v: unknown): Stored | null {
  if (!v || typeof v !== "object") return null;
  const o = v as Record<string, unknown>;
  const num = (k: string) => (typeof o[k] === "number" ? (o[k] as number) : null);
  const fr = num("flaggedRejected");
  const fa = num("flaggedAccepted");
  const cases = num("cases");
  const setVersion = num("setVersion");
  if (fr === null || fa === null || cases === null || setVersion === null) return null;
  return { flaggedRejected: fr, flaggedAccepted: fa, cases, setVersion, scorer: num("scorer") ?? 1 };
}

/**
 * The gate. With no live score the candidate cannot be compared: it fails (score the live version first), unlike the
 * reader's "first version needs only a score": the verifier already has a live version.
 */
export function verifierGate(candidate: Stored, live: Stored | null, tolerance = VERIFIER_GATE_TOLERANCE): { ok: boolean; why: string[] } {
  const why: string[] = [];
  if (!live) return { ok: false, why: ["the live second reader has no score on this test set: score it first"] };
  if (candidate.setVersion !== live.setVersion || candidate.cases !== live.cases || (candidate.scorer ?? 1) !== (live.scorer ?? 1)) {
    return { ok: false, why: [`scores from another test set (live: set ${live.setVersion}, ${live.cases} rows; this: set ${candidate.setVersion}, ${candidate.cases} rows): re-score the live version first`] };
  }
  if (candidate.flaggedRejected <= live.flaggedRejected) why.push(`flags ${pct(candidate.flaggedRejected)} of rejected suggestions, live ${pct(live.flaggedRejected)} (must be more)`);
  if (candidate.flaggedAccepted > live.flaggedAccepted + tolerance + 1e-9) why.push(`flags ${pct(candidate.flaggedAccepted)} of accepted suggestions, live ${pct(live.flaggedAccepted)} (at most ${pct(live.flaggedAccepted + tolerance)})`);
  return { ok: why.length === 0, why };
}

const pct = (x: number) => `${(x * 100).toFixed(1)}%`;
