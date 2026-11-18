/**
 * Closed vocabularies owned by the claims module (PRD 5, 9.1–9.3, G.2).
 * The database CHECK lists (P3) must match these exactly.
 */

/** Source tiers, strongest first (9.1). */
export const SOURCE_TIERS = ["primary", "strong", "weak"] as const;
export type SourceTier = (typeof SOURCE_TIERS)[number];

const TIER_RANK: Record<SourceTier, number> = { primary: 3, strong: 2, weak: 1 };
export const tierRank = (tier: SourceTier) => TIER_RANK[tier];

/** Confidence labels (9.2). */
export const CONFIDENCE_LABELS = ["verified", "likely", "single_weak_source", "sources_disagree"] as const;
export type Confidence = (typeof CONFIDENCE_LABELS)[number];

/** DFR stage ladder (9.3), in PRD order: first match wins, top = highest priority. */
export const DFR_STAGES = ["ended", "expanded", "deployed", "procurement", "pilot", "intent"] as const;
export type DfrStage = (typeof DFR_STAGES)[number];

export const STANCES = ["supports", "contradicts"] as const;
export type Stance = (typeof STANCES)[number];

export const DATE_PRECISIONS = ["day", "month", "year"] as const;
export type DatePrecision = (typeof DATE_PRECISIONS)[number];

export const PROGRAMS = ["dfr"] as const;
export type Program = (typeof PROGRAMS)[number];

/**
 * Claim types named in the PRD (5, 9.12, FR-KUND-2, G.2). Provisional: the
 * fixed field schema per type is settled in S-7/S-12 (P5).
 */
export const CLAIM_TYPES = [
  "stage",
  "tender",
  "grant",
  "initiative",
  "dock_deployment",
  "person_role",
  "appearance",
  "membership",
  "waiver",
  "kundali.statement",
  "kundali.past_work",
  "kundali.team",
  "kundali.network_path",
] as const;
export type ClaimType = (typeof CLAIM_TYPES)[number];

/** Claim types the UI calls "signals" (glossary). */
export const SIGNAL_CLAIM_TYPES: readonly ClaimType[] = ["stage", "tender", "grant", "initiative"];
