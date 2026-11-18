import { DEFAULT_FUTURE_INTENT_PHRASES, futureIntentPhrases, type Confidence, type DfrStage } from "@/modules/claims";
import { isWithinMonths } from "@/shared/time";
import { checkApproachable, type ApproachableInput } from "./approachable";

/**
 * Rule 9.12 (v0.3): a lead candidate is an agency that has a DJI Dock and
 * that we can approach. Both parts are checked from data; a person then
 * qualifies it on the Leads page (this function never creates a lead).
 * - Has a DJI Dock: at least one Confirmed `dock_deployment` claim at the
 *   agency itself, with vendor in `dockVendors`. Likely, Unverified and
 *   Contradicted claims don't count. A parent body's dock does not count
 *   (S-local-30, owner decision 10 Nov 2026): screens may show it as context.
 * - The dock is live and recent (S-local-64, owner 18 Nov 2026): see `dockLiveProblem`.
 * - We can approach: at least one contact at the agency with contact status
 *   Champion or Decision maker who is approachable (see approachable.ts;
 *   owner decision 2, 10 Nov 2026, S-local-33).
 * - Scores well enough: the agency's tier (Fit + Intent, rule 9.7 v2) is 1 or 2.
 *   Tier 3, or no score yet, is not a lead.
 * Vendor match: case-insensitive on the first word, so "DJI Enterprise"
 * matches DJI.
 * SQL twins: `lead_dock_problem`, `lead_gate`, `v_lead_board` (S-local-64); parity test
 * tests/db/s-local-64-lead-dock-age.test.ts. Params: `rule_version 'lead'`.
 */

export type LeadParams = {
  /** Dock vendors that qualify (9.12: DJI only; [OPEN] see PRD 19). */
  dockVendors: string[];
  /** The contact's job must be verified within this many months (`rule_version 'recheck'.employmentMonths`). */
  verifiedWithinMonths: number;
  /** Tiers (Fit + Intent) that may become a lead: 1 and 2. */
  qualifyingTiers: number[];
  /** The dock fact's newest proof must be at most this many months old (`rule_version 'lead'.dockMaxMonths`). */
  dockMaxMonths: number;
  /** Dock stages at which a dock counts (`rule_version 'lead'.dockStages`). */
  dockStages: DfrStage[];
  /** Words that make a proof quote a plan ("will install"). The app's one list, copied into `rule_version 'lead'`. */
  futureIntentPhrases: readonly string[];
};

export const DEFAULT_LEAD_PARAMS: LeadParams = {
  dockVendors: ["DJI"],
  verifiedWithinMonths: 12,
  qualifyingTiers: [1, 2],
  dockMaxMonths: 24,
  dockStages: ["pilot", "deployed", "expanded"],
  futureIntentPhrases: DEFAULT_FUTURE_INTENT_PHRASES,
};

export type DockClaimInput = {
  id: string;
  /** The account the claim is about; the caller passes `dock_deployment` claims only. */
  subjectAccountId: string;
  confidence: Confidence;
  value: { vendor: string; model?: string | null; count?: number | null };
  /** The fact's supporting proofs (stance `supports`): the quote and its page's publish date. */
  proofs: Array<{ quote: string; publishDate: Date | null }>;
  /** `claim.event_date`: used only when no proof page has a publish date. */
  eventDate: Date | null;
};

export type LeadChampionInput = { id: string } & Omit<ApproachableInput, "now" | "params">;

export type LeadCandidateInput = {
  agencyAccountId: string;
  dockClaims: DockClaimInput[];
  champions: LeadChampionInput[];
  /** The agency's effective tier (Fit + Intent) (manual parts win); null when not scored yet. */
  tier: number | null;
  /** The agency's Dock stage (rule 9.3 v2, `v_dfr_account_profile.dock_stage`); null when no stage fact is about the dock. */
  dockStage: DfrStage | null;
  now: Date;
  params?: LeadParams;
};

/** Why a Verified DJI dock fact does not make a lead (S-local-64). */
export type DockLiveProblem = "dji_dock_not_live" | "dji_dock_too_old";

export type LeadMissingPart = "confirmed_dji_dock" | DockLiveProblem | "approachable_champion" | "tier";

export type LeadCandidateResult = {
  isCandidate: boolean;
  /** The anchor dock claim (stored as the lead's first signal claim, FR-LOOP-1); null when no dock passes. */
  dockClaimId: string | null;
  /** The Verified DJI dock fact shown with the standing: the anchor, else the closest one that fails (`missing` says why). */
  shownDockClaimId: string | null;
  approachableChampionIds: string[];
  missing: LeadMissingPart[];
};

const firstWord = (s: string) => (s.trim().split(/\s+/)[0] ?? "").toLowerCase();

/** True when the claim's vendor's first word is one of `vendors` (case-insensitive). */
export function isDockVendor(vendor: string, vendors: readonly string[]): boolean {
  const word = firstWord(vendor);
  return word.length > 0 && vendors.some((v) => firstWord(v) === word);
}

/** The newest supporting proof page's publish date, else the fact's event date; null when neither is known. */
export function dockProofDate(dock: Pick<DockClaimInput, "proofs" | "eventDate">): Date | null {
  const dates = dock.proofs.map((p) => p.publishDate).filter((d): d is Date => d !== null);
  if (dates.length === 0) return dock.eventDate;
  return new Date(Math.max(...dates.map((d) => d.getTime())));
}

/**
 * S-local-64 (owner, 18 Nov 2026): a Verified DJI dock fact makes a lead only when the dock is live and recent.
 * - Not live (`dji_dock_not_live`): every supporting quote is worded as a plan ("will install a DJI Dock",
 *   the stage-word list), or the agency's Dock stage is known and is not in `dockStages` (Intent, Procurement and
 *   Ended never count). No Dock stage known: the dock fact's own words decide.
 * - Too old (`dji_dock_too_old`): the newest proof page (publish date, else the fact's event date) is more than
 *   `dockMaxMonths` old, or has no date at all.
 * Not live is checked first.
 */
export function dockLiveProblem(
  dock: Pick<DockClaimInput, "proofs" | "eventDate">,
  dockStage: DfrStage | null,
  now: Date,
  params: Pick<LeadParams, "dockMaxMonths" | "dockStages" | "futureIntentPhrases"> = DEFAULT_LEAD_PARAMS,
): DockLiveProblem | null {
  const planned = dock.proofs.length > 0 && dock.proofs.every((p) => futureIntentPhrases(p.quote, params.futureIntentPhrases).length > 0);
  if (planned) return "dji_dock_not_live";
  if (dockStage !== null && !params.dockStages.includes(dockStage)) return "dji_dock_not_live";
  const date = dockProofDate(dock);
  if (date === null || !isWithinMonths(date, now, params.dockMaxMonths)) return "dji_dock_too_old";
  return null;
}

const RANK: Record<"ok" | DockLiveProblem, number> = { ok: 0, dji_dock_too_old: 1, dji_dock_not_live: 2 };

/** The agency's Verified DJI dock facts, best first: passing, then too old, then not live; newest proof, then id. */
function rankDocks(input: LeadCandidateInput, params: LeadParams) {
  return input.dockClaims
    .filter((c) => c.subjectAccountId === input.agencyAccountId && c.confidence === "verified" && isDockVendor(c.value.vendor, params.dockVendors))
    .map((c) => {
      const problem = dockLiveProblem(c, input.dockStage, input.now, params);
      return { id: c.id, problem, rank: RANK[problem ?? "ok"], date: dockProofDate(c)?.getTime() ?? -Infinity };
    })
    .sort((a, b) => a.rank - b.rank || b.date - a.date || (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
}

export function leadCandidate(input: LeadCandidateInput): LeadCandidateResult {
  const params = input.params ?? DEFAULT_LEAD_PARAMS;
  const best = rankDocks(input, params)[0] ?? null;
  const dockClaimId = best && best.problem === null ? best.id : null;

  const approachableChampionIds = input.champions
    .filter(
      (c) =>
        checkApproachable({
          ...c,
          now: input.now,
          params: { verifiedWithinMonths: params.verifiedWithinMonths },
        }).approachable,
    )
    .map((c) => c.id);

  const missing: LeadMissingPart[] = [];
  if (best === null) missing.push("confirmed_dji_dock");
  else if (best.problem !== null) missing.push(best.problem);
  if (approachableChampionIds.length === 0) missing.push("approachable_champion");
  if (input.tier === null || !params.qualifyingTiers.includes(input.tier)) missing.push("tier");

  return { isCandidate: missing.length === 0, dockClaimId, shownDockClaimId: best?.id ?? null, approachableChampionIds, missing };
}
