import { monthKey } from "@/shared/time";
import type { Confidence, DfrStage } from "./vocab";

/**
 * Rule 9.3 v2 (owner, 11 Nov 2026, S-local-45): the stage only goes up.
 * - Order key = the date the words state, else the page's publish date. A fact
 *   whose only date is the day we saved the page has no order key (null).
 * - lastEnded = the newest Ended with an order key. An Ended without one ends
 *   nothing; it is returned in `heldEndedIds` for a person to date.
 * - Candidates = Verified non-Ended facts whose month is after lastEnded's
 *   month (a same-month Ended wins). With no lastEnded, undated facts count too:
 *   only the highest matters.
 * - Stage = the highest ladder value among candidates; anchor = the newest fact
 *   at that stage. No candidates and a lastEnded → Ended.
 * - Expansion: when the stage is Deployed or Expanded, a lower fact dated in a
 *   later month than the first fact at the current stage is the next round
 *   ("Expansion: Intent"); the highest such, newest on a tie. Never the stage.
 * - Scope: `dockStage` runs the same rule on facts about the dock / DFR programme
 *   only; the Drone stage runs it on all stage facts.
 * SQL parity: v_dfr_account_profile (migration S-local-45), tests/db/s-local-45-stage-v2.test.ts.
 */

export type StageScope = "dock" | "drones";

export type StageClaimInput = {
  id: string;
  stage: DfrStage;
  /** Stated date, else publish date; null when only the saved day is known. */
  orderDate: Date | null;
  confidence: Confidence;
  /** What the fact is about; missing = drones in general. */
  scope?: StageScope;
};

export type CurrentStage = {
  stage: DfrStage;
  anchorClaimId: string;
  expansion: { stage: DfrStage; claimId: string } | null;
  /** Verified Ended facts with no order key: they end nothing until a person dates them. */
  heldEndedIds: string[];
} | null;

/** Higher = further along (Ended is handled apart). */
const HEIGHT: Record<DfrStage, number> = { intent: 1, pilot: 2, procurement: 3, deployed: 4, expanded: 5, ended: 0 };

/** Champion role and brief approach per stage (9.3 table). */
export const STAGE_GUIDE: Record<DfrStage, { championRole: string; briefApproach: string }> = {
  ended: { championRole: "Running (past)", briefApproach: "Learn why; win back" },
  expanded: { championRole: "Running", briefApproach: "Expansion, add-on, displacement" },
  deployed: { championRole: "Running", briefApproach: "Add-on or displacement" },
  procurement: { championRole: "Evaluating", briefApproach: "Meet the spec; respect quiet period" },
  pilot: { championRole: "Evaluating", briefApproach: "Win the pilot; shape requirements" },
  intent: { championRole: "Researching", briefApproach: "Educate; be the first credible voice" },
};

/** Live stages: after these, lower facts are an Expansion. */
export const LIVE_STAGES: readonly DfrStage[] = ["expanded", "deployed"];

const month = (d: Date | null) => (d ? monthKey(d) : null);
/** Newest first; undated last. */
const byNewest = (a: StageClaimInput, b: StageClaimInput) => (b.orderDate?.getTime() ?? -Infinity) - (a.orderDate?.getTime() ?? -Infinity);

export function currentStage(claims: readonly StageClaimInput[]): CurrentStage {
  const verified = claims.filter((c) => c.confidence === "verified");
  if (verified.length === 0) return null;

  const heldEndedIds = verified.filter((c) => c.stage === "ended" && c.orderDate === null).map((c) => c.id);
  const lastEnded = verified.filter((c) => c.stage === "ended" && c.orderDate !== null).sort(byNewest)[0] ?? null;
  const endedMonth = month(lastEnded?.orderDate ?? null);

  const candidates = verified.filter((c) => {
    if (c.stage === "ended") return false;
    if (endedMonth === null) return true;
    const m = month(c.orderDate);
    return m !== null && m > endedMonth;
  });

  if (candidates.length === 0) {
    return lastEnded ? { stage: "ended", anchorClaimId: lastEnded.id, expansion: null, heldEndedIds } : null;
  }

  const top = Math.max(...candidates.map((c) => HEIGHT[c.stage]));
  const atTop = candidates.filter((c) => HEIGHT[c.stage] === top).sort(byNewest);
  const anchor = atTop[0]!; // non-empty: top is the height of at least one candidate

  let expansion: { stage: DfrStage; claimId: string } | null = null;
  if (LIVE_STAGES.includes(anchor.stage)) {
    const firstLive = atTop.map((c) => month(c.orderDate)).filter((m): m is string => m !== null).sort()[0] ?? null;
    if (firstLive !== null) {
      const later = candidates
        .filter((c) => HEIGHT[c.stage] < top && (month(c.orderDate) ?? "") > firstLive)
        .sort((a, b) => HEIGHT[b.stage] - HEIGHT[a.stage] || byNewest(a, b));
      if (later[0]) expansion = { stage: later[0].stage, claimId: later[0].id };
    }
  }
  return { stage: anchor.stage, anchorClaimId: anchor.id, expansion, heldEndedIds };
}

/** Dock stage: the same rule over the facts about the dock / DFR programme only. */
export const dockStage = (claims: readonly StageClaimInput[]): CurrentStage => currentStage(claims.filter((c) => c.scope === "dock"));

/**
 * Stage words (9.3, 9.13): "will", "plans to", "aims to" and their equivalents never produce Deployed or
 * Expanded. Owner decision 25 (17 Nov 2026): such a fact is re-tagged Intent ("planning to"), not thrown away.
 * The one list for the whole app (the reader's check in extraction imports it). Left out on purpose because they
 * mostly do not mean the future: bare "plans" / "proposed", German "plant" (English "plant"), French "compte" (also
 * "account"). German "wird" / "werden" stay: they are often the future in police news (checked on the gold set).
 */
export const DEFAULT_FUTURE_INTENT_PHRASES: readonly string[] = [
  // en
  "will", "plans to", "planning to", "plan to", "aims to", "aim to", "intends to", "intend to", "is set to", "are set to",
  "expects to", "is expected to", "is launching", "are launching", "scheduled to", "planned", "upcoming", "next year",
  // pt
  "vai", "ira", "irao", "planeia", "planeja", "pretende", "preve", "tenciona",
  // es, ca
  "va a", "planea", "planifica", "prevé", "tiene previsto",
  // fr
  "prevoit", "envisage", "devrait", "projette",
  // de: "wird" / "werden" stay (the gold set's Hamburg page uses "werden" for a plan); with a re-tag to Intent an
  // ambiguous passive costs a stage step, not the fact.
  "wird", "werden", "soll", "sollen", "beabsichtigt", "künftig", "zukünftig", "demnächst", "geplant", "in zukunft", "werden wird", "eingesetzt werden soll",
  // nl
  "zal", "zullen",
  // no, da, sv
  "skal", "vil", "kommer att",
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

/** A quote with future-intent wording may not support a Deployed or Expanded claim (re-tag it Intent). */
export function stageWordingViolation(stage: DfrStage, quote: string): string[] {
  return stage === "deployed" || stage === "expanded" ? futureIntentPhrases(quote) : [];
}

/** The stage a quote can carry: Deployed or Expanded with future-intent words becomes Intent (owner decision 25). */
export function stageForWords<S extends string>(stage: S, quote: string): S | "intent" {
  return (stage === "deployed" || stage === "expanded") && futureIntentPhrases(quote).length > 0 ? "intent" : stage;
}
