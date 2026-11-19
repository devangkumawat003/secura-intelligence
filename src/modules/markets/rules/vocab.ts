/**
 * Closed vocabularies of the markets module (S-local-31), mirrored by the SQL
 * CHECKs in 20261110190000_s_local_31_32_markets.sql. Screen words come from the
 * V7 boards (V7_Markets, V7_Country*).
 */

export const COUNTRY_FACT_SECTIONS = [
  "basics",
  "procurement",
  "approvers",
  "thresholds",
  "money_band",
  "flight",
  "chinese_drones",
  "buying_window",
] as const;
export type CountryFactSection = (typeof COUNTRY_FACT_SECTIONS)[number];

export const SECTION_WORDS: Record<CountryFactSection, string> = {
  basics: "Country basics",
  procurement: "Procurement rules",
  approvers: "Approvers", // procurement approval authority
  thresholds: "Thresholds",
  money_band: "Money bands",
  flight: "Flight rules",
  chinese_drones: "Rules on Chinese drones",
  buying_window: "Buying window",
};

export const RULE_LEVELS = ["advice", "review", "restriction", "ban"] as const;
export type RuleLevel = (typeof RULE_LEVELS)[number];

/** Board "How to read this table" › Rules on Chinese drones. */
export const RULE_LEVEL_WORDS: Record<RuleLevel, { label: string; help: string }> = {
  advice: { label: "Advice", help: "guidance only, not binding." },
  review: { label: "Review", help: "the government is reviewing it." },
  restriction: { label: "Restriction", help: "a binding rule limits use in some cases." },
  ban: { label: "Ban", help: "police or fire may not use them." },
};
export const NO_RULE_FOUND = "None found";

export function isRuleLevel(v: unknown): v is RuleLevel {
  return typeof v === "string" && (RULE_LEVELS as readonly string[]).includes(v);
}

/** PRD FR-SIG-8 rejection codes, same words as the review screen. */
export const FACT_REJECT_REASONS = ["wrong_entity", "not_in_text", "overstated", "outdated", "irrelevant", "duplicate"] as const;
export type FactRejectReason = (typeof FACT_REJECT_REASONS)[number];
export const FACT_REJECT_WORDS: Record<FactRejectReason, string> = {
  wrong_entity: "About another agency or person",
  not_in_text: "Not in the words on the page",
  overstated: "Says more than the page does",
  outdated: "Out of date",
  irrelevant: "Not relevant",
  duplicate: "Already known",
};

export const PRIORITY_WORDS = { high: "High", medium: "Medium", low: "Low", no_dock: "No dock found" } as const;

/** Board legend: Accounts with a dock, one bar per country. */
export const DOCK_CLASS_WORDS = {
  dji_verified: "DJI dock, verified",
  dji_not_verified: "DJI dock, not Verified yet",
  maker_not_named: "Dock, maker not named",
  competitor: "Competitor dock",
} as const;

export const MARKET_SEGMENTS = ["police", "fire", "other"] as const;
export type MarketSegment = (typeof MARKET_SEGMENTS)[number];
export const SEGMENT_WORDS: Record<MarketSegment, string> = { police: "Police", fire: "Fire", other: "Other public bodies" };
