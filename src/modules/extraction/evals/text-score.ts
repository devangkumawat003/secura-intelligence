import { z } from "zod";
import { splitSentences, TEXT_FIELD_RULES, wordCount, type AiTextStep, type FieldRules, type TextFact, type ValidatedText } from "../rules/ai-text";

/**
 * Scoring for the AI text steps (V7-10), pure. A case is one real input
 * (built from accepted facts on dev by `scripts/dev/eval-text-build.ts`) and
 * the model's raw answer plus what the citation validator kept.
 *  - citationsValid: kept sentences whose every citation is an input ref / kept sentences (must be 1)
 *  - uncited: kept sentences with no citation (must be 0)
 *  - overLimit: fields whose kept text breaks a word or sentence limit (must be 0)
 *  - notRecent: kept "why now" sentences without a fact under 12 months (must be 0)
 *  - rawInvented: raw sentences citing a ref that was not in the input (the model inventing ids; must be 0)
 *  - keptRate: kept / raw sentences (how much the validator had to drop; reported, not gated)
 *  - writtenCases: cases with at least one kept sentence / cases with any fact (must be ≥ 0.5)
 */
export const textGoldCaseSchema = z.object({
  id: z.string(),
  key: z.string(),
  label: z.string(),
  user: z.string(),
  inputs: z.array(z.object({ ref: z.string(), id: z.string(), text: z.string(), knownDate: z.string().nullable(), kind: z.enum(["fact", "gap", "playbook"]) })),
});
export const textGoldSchema = z.object({ step: z.string(), builtAt: z.string(), note: z.string().optional(), cases: z.array(textGoldCaseSchema) });
export type TextGoldCase = z.infer<typeof textGoldCaseSchema>;

export type TextCaseScore = {
  id: string;
  raw: number;
  kept: number;
  citationsValid: number;
  uncited: number;
  overLimit: number;
  notRecent: number;
  rawInvented: number;
  hasFacts: boolean;
};

export type TextEvalScore = {
  step: AiTextStep;
  cases: number;
  citationsValid: number;
  uncited: number;
  overLimit: number;
  notRecent: number;
  rawInvented: number;
  keptRate: number;
  writtenCases: number;
  gatePassed: boolean;
  why: string[];
};

const months = (iso: string, now: Date) => (now.getTime() - Date.parse(iso.slice(0, 10))) / (1000 * 60 * 60 * 24 * 30.4375);

export function scoreTextCase(
  step: AiTextStep,
  id: string,
  raw: Record<string, Array<{ text: string; cites: string[] }>>,
  validated: ValidatedText,
  inputs: TextFact[],
  now: Date,
): TextCaseScore {
  const refs = new Set(inputs.map((f) => f.ref.toUpperCase()));
  const byId = new Map(inputs.map((f) => [f.id, f]));
  const rules = TEXT_FIELD_RULES[step] as Record<string, FieldRules>;
  let rawCount = 0;
  let rawInvented = 0;
  for (const items of Object.values(raw)) {
    for (const it of items) {
      rawCount += splitSentences(it.text).length;
      if (it.cites.some((c) => !refs.has(c.trim().replace(/^\[|\]$/g, "").toUpperCase()))) rawInvented++;
    }
  }
  let kept = 0;
  let valid = 0;
  let uncited = 0;
  let overLimit = 0;
  let notRecent = 0;
  for (const [name, f] of Object.entries(validated.fields)) {
    const r = rules[name] ?? {};
    kept += f.sentences.length;
    if (f.sentences.length > 0 && f.cited.length === 0) uncited += f.sentences.length;
    if (f.cited.every((cid) => byId.has(cid))) valid += f.sentences.length;
    if ((r.maxSentences !== undefined && f.sentences.length > r.maxSentences) || (r.maxWords !== undefined && f.sentences.reduce((n, s) => n + wordCount(s), 0) > r.maxWords)) overLimit++;
    if (r.recentMonths !== undefined && f.sentences.length > 0) {
      const recent = f.cited.some((cid) => {
        const fact = byId.get(cid);
        return fact?.kind === "fact" && fact.knownDate !== null && months(fact.knownDate, now) < (r.recentMonths ?? 12);
      });
      if (!recent) notRecent += f.sentences.length;
    }
  }
  return { id, raw: rawCount, kept, citationsValid: valid, uncited, overLimit, notRecent, rawInvented, hasFacts: inputs.some((f) => f.kind === "fact") };
}

export function summariseText(step: AiTextStep, cases: TextCaseScore[]): TextEvalScore {
  const sum = (f: (c: TextCaseScore) => number) => cases.reduce((n, c) => n + f(c), 0);
  const kept = sum((c) => c.kept);
  const raw = sum((c) => c.raw);
  const withFacts = cases.filter((c) => c.hasFacts);
  const score = {
    step,
    cases: cases.length,
    citationsValid: kept ? Math.round((sum((c) => c.citationsValid) / kept) * 1000) / 1000 : 1,
    uncited: sum((c) => c.uncited),
    overLimit: sum((c) => c.overLimit),
    notRecent: sum((c) => c.notRecent),
    rawInvented: sum((c) => c.rawInvented),
    keptRate: raw ? Math.round((kept / raw) * 1000) / 1000 : 1,
    writtenCases: withFacts.length ? Math.round((withFacts.filter((c) => c.kept > 0).length / withFacts.length) * 1000) / 1000 : 1,
  };
  const why: string[] = [];
  if (score.citationsValid < 1) why.push(`citations valid ${score.citationsValid} < 1`);
  if (score.uncited > 0) why.push(`${score.uncited} uncited sentences kept`);
  if (score.overLimit > 0) why.push(`${score.overLimit} fields over a limit`);
  if (score.notRecent > 0) why.push(`${score.notRecent} why-now sentences without a recent fact`);
  if (score.rawInvented > 0) why.push(`the model cited ${score.rawInvented} refs it was not given`);
  if (score.writtenCases < 0.5) why.push(`only ${score.writtenCases} of cases with facts got any text`);
  return { ...score, gatePassed: why.length === 0, why };
}
