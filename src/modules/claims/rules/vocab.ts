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
  // S-local-102: a company's revenue (private security universe floor). Not a signal.
  "company_revenue",
  // S-local-109: what a company offers and whom it serves (ABM profile of a private security company). Not signals.
  "service_offered",
  "client_served",
  "kundali.statement",
  "kundali.past_work",
  "kundali.team",
  "kundali.network_path",
] as const;
export type ClaimType = (typeof CLAIM_TYPES)[number];

/** Claim types the UI calls "signals" (glossary). */
export const SIGNAL_CLAIM_TYPES: readonly ClaimType[] = ["stage", "tender", "grant", "initiative"];

/** S-local-109: the services a private security company offers (closed list; owner, 20 Nov 2026). */
export const SERVICES = [
  "static_guarding",
  "mobile_patrol",
  "alarm_response",
  "remote_video_monitoring",
  "alarm_receiving_centre",
  "cctv_installation",
  "access_control",
  "intruder_alarms",
  "fire_systems",
  "event_security",
  "close_protection",
  "aviation_security",
  "cash_services",
  "k9",
  "consulting",
  "cyber_security",
  "facility_services",
  "drones",
  "docked_drones",
  "autonomous_drones",
  "ground_robots",
  "counter_drone",
] as const;
export type Service = (typeof SERVICES)[number];
/** The three drone services the owner asks about on every SSP account. */
export const DRONE_SERVICES: readonly Service[] = ["drones", "docked_drones", "autonomous_drones"];

/** S-local-109: sectors of a company's customers (closed list). */
export const CLIENT_SECTORS = [
  "port",
  "airport",
  "logistics",
  "data_centre",
  "manufacturing",
  "energy",
  "utilities",
  "retail",
  "construction",
  "real_estate",
  "healthcare",
  "education",
  "government",
  "transport",
  "events",
  "other",
] as const;
export type ClientSector = (typeof CLIENT_SECTORS)[number];
