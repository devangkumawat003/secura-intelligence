import { monthKey } from "@/shared/time";
import { DFR_STAGES, type Confidence, type DfrStage } from "./vocab";

/**
 * Rule 9.3 (v0.3): an agency's current stage is its most recent Confirmed
 * stage claim by event date. Ladder order breaks ties only between claims in
 * the same month. Likely stage claims show, labelled, but never set the stage.
 */

export type StageClaimInput = {
  id: string;
  stage: DfrStage;
  eventDate: Date;
  confidence: Confidence;
};

export type CurrentStage = { stage: DfrStage; anchorClaimId: string } | null;

/** Lower index = higher priority on a same-month tie (Ended first). */
const ladderIndex = (stage: DfrStage) => DFR_STAGES.indexOf(stage);

/** Champion role and brief approach per stage (9.3 table). */
export const STAGE_GUIDE: Record<DfrStage, { championRole: string; briefApproach: string }> = {
  ended: { championRole: "Running (past)", briefApproach: "Learn why; win back" },
  expanded: { championRole: "Running", briefApproach: "Expansion, add-on, displacement" },
  deployed: { championRole: "Running", briefApproach: "Add-on or displacement" },
  procurement: { championRole: "Evaluating", briefApproach: "Meet the spec; respect quiet period" },
  pilot: { championRole: "Evaluating", briefApproach: "Win the pilot; shape requirements" },
  intent: { championRole: "Researching", briefApproach: "Educate; be the first credible voice" },
};

export function currentStage(claims: readonly StageClaimInput[]): CurrentStage {
  const confirmed = claims.filter((c) => c.confidence === "confirmed");
  if (confirmed.length === 0) return null;

  const sorted = [...confirmed].sort((a, b) => {
    const byMonth = monthKey(b.eventDate).localeCompare(monthKey(a.eventDate));
    if (byMonth !== 0) return byMonth;
    const byLadder = ladderIndex(a.stage) - ladderIndex(b.stage);
    if (byLadder !== 0) return byLadder;
    return b.eventDate.getTime() - a.eventDate.getTime();
  });

  const anchor = sorted[0]!; // non-empty: checked above
  return { stage: anchor.stage, anchorClaimId: anchor.id };
}

/**
 * Stage words (9.3, 9.13): "will", "plans to", "aims to" and their
 * equivalents never produce Deployed. Phrases come from rule_version
 * `keywords` per language; these are the starter set.
 */
export const DEFAULT_FUTURE_INTENT_PHRASES: readonly string[] = [
  // en
  "will", "plans to", "planning to", "plan to", "aims to", "aim to", "intends to", "is set to", "expects to", "is expected to",
  // pt
  "vai", "ira", "irao", "planeia", "planeja", "pretende", "preve", "tenciona",
  // es
  "va a", "planea", "planifica", "prevé", "preve", "tiene previsto", "pretende",
  // fr
  "prevoit", "compte", "envisage", "devrait", "projette",
  // de
  "plant", "wird", "werden", "soll", "beabsichtigt",
];

const stripAccents = (s: string) => s.normalize("NFD").replace(/\p{Diacritic}/gu, "");
const normalise = (s: string) => stripAccents(s.normalize("NFKC")).toLowerCase().replace(/\s+/g, " ");

/** Future-intent phrases found in `text` (whole-word, accent- and case-insensitive). */
export function futureIntentPhrases(
  text: string,
  phrases: readonly string[] = DEFAULT_FUTURE_INTENT_PHRASES,
): string[] {
  const haystack = normalise(text);
  const found = new Set<string>();
  for (const phrase of phrases) {
    const needle = normalise(phrase).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
    if (new RegExp(`(?<![\\p{L}\\p{N}])${needle}(?![\\p{L}\\p{N}])`, "u").test(haystack)) {
      found.add(phrase);
    }
  }
  return [...found];
}

/** A quote with future-intent wording may not support a Deployed claim. */
export function stageWordingViolation(stage: DfrStage, quote: string): string[] {
  return stage === "deployed" ? futureIntentPhrases(quote) : [];
}
