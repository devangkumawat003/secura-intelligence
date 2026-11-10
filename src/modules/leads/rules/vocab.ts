/**
 * Closed vocabularies owned by the leads module (9.12, FR-LOOP-4/5).
 * The database CHECK lists (P7) must match these exactly.
 *
 * S-6 pending: Appendix G.2 still has `lead.status` CHECK (new, accepted,
 * rejected). v0.3 replaces it with the ladder below; the migration waits for
 * S-6 approval.
 */

/** Lead status ladder (FR-LOOP-5), in forward order, then the side exit. */
export const LEAD_STATUSES = [
  "qualified",
  "contacted",
  "interested",
  "meeting",
  "pipeline_entry",
  "disqualified",
] as const;
export type LeadStatus = (typeof LEAD_STATUSES)[number];

/** Disqualify reasons (9.12 "Qualified by"). `other` needs a note. */
export const DISQUALIFY_REASONS = [
  "wrong_unit",
  "dock_decommissioned",
  "champion_unreachable",
  "existing_relationship",
  "other",
] as const;
export type DisqualifyReason = (typeof DISQUALIFY_REASONS)[number];

/** Activity kinds that move a lead forward (FR-LOOP-5). */
export const LEAD_ACTIVITIES = ["sent", "genuine_reply", "meeting_held", "crm_pipeline_entry"] as const;
export type LeadActivity = (typeof LEAD_ACTIVITIES)[number];

/** Champion statuses (9.8) as the lead rule sees them; owned by champions. */
export type ChampionStatusInput = "candidate" | "engaged" | "champion" | "lost";

export type EmailStatusInput = "valid" | "risky" | "bounced";

/**
 * Owner decision (29 Oct 2026): only DJI Docks make a lead. These dock
 * vendors are competitors. Their deployments are kept as evidence and the
 * agencies stay prospects, but they never qualify.
 */
export const COMPETITOR_DOCK_VENDORS = ["Skydio", "Flock Safety", "BRINC", "Axon"] as const;
