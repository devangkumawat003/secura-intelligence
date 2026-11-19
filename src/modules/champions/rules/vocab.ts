/**
 * Closed vocabularies owned by the champions module (PRD 5, 9.6, 9.8,
 * FR-CHAMP-2/3/4, G.2 `champion`). The database CHECK lists must match these exactly.
 */

/** Status ladder (9.8, FR-CHAMP-3): Candidate → Engaged → Champion → Lost. */
export const CHAMPION_STATUSES = ["candidate", "engaged", "champion", "lost"] as const;
export type ChampionStatus = (typeof CHAMPION_STATUSES)[number];

/** Champion role: the person's relation to the DFR program (glossary, 9.3 table). */
export const CHAMPION_ROLES = ["researching", "evaluating", "running"] as const;
export type ChampionRole = (typeof CHAMPION_ROLES)[number];

/** Buying roles (9.6). */
export const BUYING_ROLES = ["champion", "coach", "influencer", "economic_buyer", "user"] as const;
export type BuyingRole = (typeof BUYING_ROLES)[number];

/** What each buying role does (9.6 table, verbatim). */
export const BUYING_ROLE_DESCRIPTIONS: Record<BuyingRole, string> = {
  champion: "Influences the decision and pushes for Secura",
  coach: "Gives inside information but will not push",
  influencer: "Shapes opinion: technical advisor, consultant, SI, association leader",
  economic_buyer: "Signs off on the money",
  user: "Flies the drones; may have no say in buying",
};

/**
 * Proof of involvement types (FR-CHAMP-4): quoted in an article, named in a
 * case study, speaking, filmed, posting, signing a document.
 */
export const PROOF_TYPES = ["quoted", "named_in_case_study", "speaking", "filmed", "posting", "signing"] as const;
export type ProofType = (typeof PROOF_TYPES)[number];

/**
 * Contact status (rule 9.6, owner decision 3, S-local-33): one field per person
 * at an account, replacing the status ladder and buying roles above (kept for
 * history). Null means "Not checked yet". Matches the DB CHECK on
 * `champion.contact_status`.
 */
export const CONTACT_STATUSES = ["champion", "decision_maker", "drone_advocate", "not_relevant"] as const;
export type ContactStatus = (typeof CONTACT_STATUSES)[number];

/** Rule 9.12 "We can approach": the statuses that can back a lead. */
export const APPROACHABLE_CONTACT_STATUSES: readonly ContactStatus[] = ["champion", "decision_maker"];

/** Where a contact status came from (`champion.contact_status_origin`; `rule` = the Auto-accept job from an accepted fact, S-local-96). */
export const CONTACT_STATUS_ORIGINS = ["manual", "ai", "rule"] as const;
export type ContactStatusOrigin = (typeof CONTACT_STATUS_ORIGINS)[number];

/** Email state shown on Contacts (`v_contact_list.email_state`). */
export const CONTACT_EMAIL_STATES = ["verified", "unverified", "not_found"] as const;
export type ContactEmailState = (typeof CONTACT_EMAIL_STATES)[number];

export const isContactStatus = (v: unknown): v is ContactStatus =>
  typeof v === "string" && (CONTACT_STATUSES as readonly string[]).includes(v);
