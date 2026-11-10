/**
 * Every line cites a fact (pattern ported from Dock Radar `src/lib/ai/brief.ts`, `validateBrief`).
 *
 * "Never a confident statement that is not true": a model line without a source is exactly
 * that. So the model is asked for JSON in which EVERY line names the fact ids it rests on,
 * and this check — not the prompt — enforces it. A line citing nothing, or citing any id we
 * did not give it, is dropped and counted. The prompt asks; the code decides.
 *
 * Disagreements are the model's to NAME, never to settle: a disagreement line must cite at
 * least two different facts (both sides), or it is dropped. Disagreements the code found
 * itself are put first (deduped), so one the model missed is still shown.
 *
 * Fixes vs Dock Radar:
 * - Lines cut by a section cap are counted in `dropped` (reason "over the section limit");
 *   Dock Radar discarded them silently.
 * - One word limit, `CITED_LINE_MAX_WORDS`, used by both the prompt (`citedLinesPromptRules`)
 *   and the trimming (`oneFact`). Dock Radar's prompt said 20 words while the code cut at 25.
 * - Ids are stable fact ids (see `knownIds`), never positions in a list.
 *
 * Pure: no I/O, no clock.
 */

export const CITED_SECTIONS = ["stands", "matters", "next", "questions", "disagreements"] as const;
export type CitedSection = (typeof CITED_SECTIONS)[number];

/** The most lines each section keeps by default. Beyond that the card stops being a glance. */
export const CITED_SECTION_MAX: Readonly<Record<CitedSection, number>> = {
  stands: 2,
  matters: 4,
  next: 2,
  questions: 3,
  disagreements: 3,
};

/**
 * A line is one fact: past this many words, whole trailing sentences are dropped (never cut
 * mid-sentence). The SAME constant is written into the prompt by `citedLinesPromptRules`, so
 * the model is told the limit the code applies.
 */
export const CITED_LINE_MAX_WORDS = 25;

/** Longest raw text read from one model line before trimming. */
const TEXT_MAX = 500;

export const CITED_DROP_REASONS = {
  noText: "no text",
  noCitation: "cites no fact",
  disagreementOneSide: "a disagreement must cite both sides",
  overLimit: "over the section limit",
} as const;

export interface CitedLine {
  text: string;
  /** Stable fact ids, deduped, in the order given. */
  cite: string[];
  /** "code" = a disagreement the code found; "ai" = a line the model wrote. */
  by: "ai" | "code";
}

export interface CodeDisagreement {
  text: string;
  cite: string[];
}

export interface DroppedLine {
  section: CitedSection;
  text: string;
  cite: string[];
  reason: string;
}

export interface CitedLinesLimits {
  sectionMax?: Partial<Record<CitedSection, number>>;
  maxWords?: number;
}

export interface CitedLinesInput {
  /** The model's parsed JSON: `{ stands: [{ text, cite: [id] }], ... }`. Anything else is tolerated. */
  sections: unknown;
  /**
   * The fact ids the model was shown. These MUST be stable fact ids (e.g. claim uuids), never
   * positions ("fact 3") — a positional id silently points at a different fact when the list
   * order changes between prompt and check.
   */
  knownIds: ReadonlySet<string>;
  /** Disagreements found by code. Always shown, first, deduped by their set of cited ids. */
  codeDisagreements?: readonly CodeDisagreement[];
  limits?: CitedLinesLimits;
}

export interface CitedLinesResult {
  lines: Record<CitedSection, CitedLine[]>;
  dropped: DroppedLine[];
  /** True when the model contributed nothing usable (only code disagreements, if any). */
  empty: boolean;
}

const words = (s: string): number => s.split(/\s+/).filter(Boolean).length;

/** Keep whole sentences up to `maxWords` words; the first sentence always stays. */
export function oneFact(text: string, maxWords: number = CITED_LINE_MAX_WORDS): string {
  // A sentence ends at .!? followed by a space and a capital — so "RUNCO S.A. is" and "0.85" stay whole.
  const sentences = text
    .split(/(?<=[.!?])\s+(?=[A-Z"'(])/)
    .map((x) => x.trim())
    .filter(Boolean);
  const [first, ...rest] = sentences;
  if (first === undefined) return text;
  let out = first;
  let count = words(first);
  for (const s of rest) {
    count += words(s);
    if (count > maxWords) break;
    out += ` ${s}`;
  }
  return out;
}

/** The rule lines for the prompt, built from the same limits the check applies. */
export function citedLinesPromptRules(limits: CitedLinesLimits = {}): string[] {
  const max = sectionLimits(limits);
  const maxWords = limits.maxWords ?? CITED_LINE_MAX_WORDS;
  return [
    'Every line MUST cite the id(s) of the fact(s) it rests on, exactly as written. A line you cannot cite, do not write.',
    `Each line is ONE fact in at most ${maxWords} words.`,
    `Section limits: ${CITED_SECTIONS.map((s) => `${s} at most ${max[s]}`).join(", ")}. Fewer is better.`,
    'When two facts disagree, do NOT decide who is right. Put it under "disagreements" and cite BOTH facts.',
  ];
}

function sectionLimits(limits: CitedLinesLimits): Record<CitedSection, number> {
  return { ...CITED_SECTION_MAX, ...limits.sectionMax } as Record<CitedSection, number>;
}

/** "[f1]" → "f1". Models echo the brackets back; that is not a wrong citation. */
function normId(v: unknown): string | null {
  if (typeof v !== "string") return null;
  const s = v.trim().replace(/^\[|\]$/g, "").trim();
  return s || null;
}

function rawLines(v: unknown): { text: unknown; cite: unknown }[] {
  if (!Array.isArray(v)) return [];
  return v.map((c: unknown) => {
    if (typeof c === "string") return { text: c, cite: [] };
    if (c && typeof c === "object") {
      const o = c as Record<string, unknown>;
      return { text: o.text, cite: o.cite };
    }
    return { text: null, cite: [] };
  });
}

const citeKey = (cite: readonly string[]): string => [...new Set(cite)].sort().join("\u0000");

/**
 * Keep the lines that cite only known facts; drop and count the rest.
 *
 * A line with ONE unknown id is dropped whole, not trimmed down to its known ids: a citation
 * to a fact that does not exist means the line was not read off the facts, and the rest of
 * its citations cannot vouch for it.
 */
export function validateCitedLines(input: CitedLinesInput): CitedLinesResult {
  const { knownIds } = input;
  const max = sectionLimits(input.limits ?? {});
  const maxWords = input.limits?.maxWords ?? CITED_LINE_MAX_WORDS;
  const obj =
    input.sections && typeof input.sections === "object" && !Array.isArray(input.sections)
      ? (input.sections as Record<string, unknown>)
      : {};

  // Code disagreements: deduped by cited-id set, first one wins.
  const code: CitedLine[] = [];
  const codeKeys = new Set<string>();
  for (const d of input.codeDisagreements ?? []) {
    const cite = [...new Set(d.cite)];
    const key = citeKey(cite);
    if (codeKeys.has(key)) continue;
    codeKeys.add(key);
    code.push({ text: d.text, cite, by: "code" });
  }

  const lines = Object.fromEntries(CITED_SECTIONS.map((s) => [s, [] as CitedLine[]])) as Record<
    CitedSection,
    CitedLine[]
  >;
  const dropped: DroppedLine[] = [];

  for (const section of CITED_SECTIONS) {
    const valid: CitedLine[] = [];
    for (const c of rawLines(obj[section])) {
      const text = typeof c.text === "string" ? oneFact(c.text.trim().slice(0, TEXT_MAX), maxWords) : "";
      const cite = [
        ...new Set((Array.isArray(c.cite) ? c.cite : [c.cite]).map(normId).filter((x): x is string => x !== null)),
      ];
      const drop = (reason: string) => dropped.push({ section, text, cite, reason });
      if (!text) {
        drop(CITED_DROP_REASONS.noText);
        continue;
      }
      if (!cite.length) {
        drop(CITED_DROP_REASONS.noCitation);
        continue;
      }
      const unknown = cite.filter((id) => !knownIds.has(id));
      if (unknown.length) {
        drop(`cites ${unknown.join(", ")}, which is not in the facts`);
        continue;
      }
      if (section === "disagreements") {
        if (cite.length < 2) {
          drop(CITED_DROP_REASONS.disagreementOneSide);
          continue;
        }
        // The model restating a disagreement the code already found is not a bad citation:
        // it is a duplicate, so it is skipped without being counted.
        if (code.some((d) => cite.every((id) => d.cite.includes(id)))) continue;
      }
      valid.push({ text, cite, by: "ai" });
    }

    // Code findings were not generated, so they always keep their place: they go first and
    // the model's lines fill what is left of the cap.
    const fixed = section === "disagreements" ? code : [];
    const room = Math.max(0, max[section] - fixed.length);
    lines[section] = [...fixed, ...valid.slice(0, room)];
    for (const cut of valid.slice(room)) {
      dropped.push({ section, text: cut.text, cite: cut.cite, reason: CITED_DROP_REASONS.overLimit });
    }
  }

  const empty = CITED_SECTIONS.every((s) => lines[s].every((l) => l.by === "code"));
  return { lines, dropped, empty };
}
