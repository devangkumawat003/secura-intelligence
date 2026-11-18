import { z } from "zod";
import { DEFAULT_DOCK_MAKER_PARAMS } from "./dock-vendor";

/**
 * What a proof quote may be (remediation plan Phase 3 items 2 and 4, S-local-68). One rule, `rule_version
 * 'proof_quote'`, read by every path that keeps a quote as proof: the AI quote check (extraction `checkAnswerSet`),
 * a person's fact form and Accept (claims write path), and the nightly data check `boilerplate_quote` (checks
 * module, SQL `data_check_params()` reads the same list). Pure.
 *
 * - `boilerplate`: tender form labels that pass the quote check but prove nothing ("Address for submission…",
 *   "A contract/lot is awarded: Yes"; data audit, 18 Nov 2026). Case-insensitive regular expressions, written so
 *   JavaScript and Postgres (`~*`) read them the same: anchors, `\s`, literal words only.
 * - `dockMakerWindowChars`: how near the dock's own words a sentence naming its maker must be (`dockMakerSentence`).
 */
export const DEFAULT_BOILERPLATE_PATTERNS: readonly string[] = [
  "^\\s*address for submission",
  "^\\s*kunngjøringstype\\s*:",
  "^\\s*a contract/lot is awarded",
  "^\\s*awarded contract - this means",
];

export const proofQuoteParamsSchema = z.object({
  boilerplate: z.array(z.string().min(1)).max(200),
  dockMakerWindowChars: z.number().int().min(0).max(5000),
});
export type ProofQuoteParams = z.infer<typeof proofQuoteParamsSchema>;

export const DEFAULT_PROOF_QUOTE_PARAMS: ProofQuoteParams = {
  boilerplate: [...DEFAULT_BOILERPLATE_PATTERNS],
  dockMakerWindowChars: DEFAULT_DOCK_MAKER_PARAMS.dockMakerWindowChars,
};

/** The live params, or the defaults when the row is missing or does not fit (never throws). */
export function parseProofQuoteParams(raw: unknown): ProofQuoteParams {
  const r = proofQuoteParamsSchema.safeParse(raw);
  return r.success ? r.data : DEFAULT_PROOF_QUOTE_PARAMS;
}

const compiled = new Map<string, RegExp | null>();
function patternOf(source: string): RegExp | null {
  if (!compiled.has(source)) {
    try {
      compiled.set(source, new RegExp(source, "iu"));
    } catch {
      compiled.set(source, null); // a pattern JS cannot read is skipped, never a crash
    }
  }
  return compiled.get(source) ?? null;
}

/** The boilerplate pattern the quote matches, or null when the quote may be proof. */
export function boilerplateMatch(quote: string, patterns: readonly string[] = DEFAULT_BOILERPLATE_PATTERNS): string | null {
  const q = quote.normalize("NFKC");
  for (const p of patterns) if (patternOf(p)?.test(q)) return p;
  return null;
}

export const isBoilerplateQuote = (quote: string, patterns?: readonly string[]): boolean => boilerplateMatch(quote, patterns) !== null;

/** Plain words for a refused boilerplate quote (log reason and form error). */
export const BOILERPLATE_QUOTE_WORDS = "the words are a form label (address for submission, notice type, contract awarded: yes), not proof";
export const BOILERPLATE_QUOTE_MESSAGE =
  "These words are a label from the notice form (like “Address for submission” or “A contract is awarded: Yes”). They prove nothing on their own. Select the sentence that states the fact.";
