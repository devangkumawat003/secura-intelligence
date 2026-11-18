import type { Confidence } from "@/modules/claims";
import { checkApproachable, type ApproachableInput } from "./approachable";

/**
 * Rule 9.12 (v0.3): a lead candidate is an agency that has a DJI Dock and
 * that we can approach. Both parts are checked from data; a person then
 * qualifies it on the Leads page (this function never creates a lead).
 * - Has a DJI Dock: at least one Confirmed `dock_deployment` claim at the
 *   agency itself, with vendor in `dockVendors`. Likely, Unverified and
 *   Contradicted claims don't count. A parent body's dock does not count
 *   (S-local-30, owner decision 10 Nov 2026): screens may show it as context.
 * - We can approach: at least one contact at the agency with contact status
 *   Champion or Decision maker who is approachable (see approachable.ts;
 *   owner decision 2, 10 Nov 2026, S-local-33).
 * - Scores well enough: the agency's tier (Fit + Intent) is 1 or 2 (owner decision 7,
 *   30 Oct 2026). Tier 3, or no score yet, is not a lead.
 * Vendor match: case-insensitive on the first word, so "DJI Enterprise"
 * matches DJI. `dock_deployment` value shape is S-7 (pending).
 */

export type LeadParams = {
  /** Dock vendors that qualify (9.12: DJI only; [OPEN] see PRD 19). */
  dockVendors: string[];
  verifiedWithinMonths: number;
  /** tier (Fit + Intent)s that may become a lead (owner decision 7: 1 and 2). */
  qualifyingTiers: number[];
};

export const DEFAULT_LEAD_PARAMS: LeadParams = { dockVendors: ["DJI"], verifiedWithinMonths: 12, qualifyingTiers: [1, 2] };

export type DockClaimInput = {
  id: string;
  /** The account the claim is about; the caller passes `dock_deployment` claims only. */
  subjectAccountId: string;
  confidence: Confidence;
  value: { vendor: string; model?: string | null; count?: number | null };
};

export type LeadChampionInput = { id: string } & Omit<ApproachableInput, "now" | "params">;

export type LeadCandidateInput = {
  agencyAccountId: string;
  dockClaims: DockClaimInput[];
  champions: LeadChampionInput[];
  /** The agency's effective tier (Fit + Intent) (manual parts win); null when not scored yet. */
  tier: number | null;
  now: Date;
  params?: LeadParams;
};

export type LeadMissingPart = "confirmed_dji_dock" | "approachable_champion" | "scuba_tier";

export type LeadCandidateResult = {
  isCandidate: boolean;
  /** The anchor dock claim (stored as the lead's first signal claim, FR-LOOP-1). */
  dockClaimId: string | null;
  approachableChampionIds: string[];
  missing: LeadMissingPart[];
};

const firstWord = (s: string) => (s.trim().split(/\s+/)[0] ?? "").toLowerCase();

/** True when the claim's vendor's first word is one of `vendors` (case-insensitive). */
export function isDockVendor(vendor: string, vendors: readonly string[]): boolean {
  const word = firstWord(vendor);
  return word.length > 0 && vendors.some((v) => firstWord(v) === word);
}

function anchorDockClaim(input: LeadCandidateInput, params: LeadParams): string | null {
  const qualifying = input.dockClaims.filter(
    (c) => c.confidence === "verified" && isDockVendor(c.value.vendor, params.dockVendors),
  );
  return qualifying.find((c) => c.subjectAccountId === input.agencyAccountId)?.id ?? null;
}

export function leadCandidate(input: LeadCandidateInput): LeadCandidateResult {
  const params = input.params ?? DEFAULT_LEAD_PARAMS;
  const dockClaimId = anchorDockClaim(input, params);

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
  if (dockClaimId === null) missing.push("confirmed_dji_dock");
  if (approachableChampionIds.length === 0) missing.push("approachable_champion");
  if (input.tier === null || !params.qualifyingTiers.includes(input.tier)) missing.push("scuba_tier");

  return { isCandidate: missing.length === 0, dockClaimId, approachableChampionIds, missing };
}
