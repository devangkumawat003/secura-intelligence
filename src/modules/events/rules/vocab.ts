// Closed vocabularies of the events module. Must match the DB CHECK lists exactly.

/** event_appearance.role */
export const APPEARANCE_ROLES = ["speaker", "panellist", "attendee", "exhibitor", "organiser"] as const;
export type AppearanceRole = (typeof APPEARANCE_ROLES)[number];

/** community.community_type */
export const COMMUNITY_TYPES = ["association", "working_group", "online_group", "standards_body", "alumni", "other"] as const;
export type CommunityType = (typeof COMMUNITY_TYPES)[number];

/** Plain words for community types (screen text). */
export const COMMUNITY_TYPE_WORDS: Record<CommunityType, string> = {
  association: "Association",
  working_group: "Working group",
  online_group: "Online group",
  standards_body: "Standards body",
  alumni: "Alumni group",
  other: "Other",
};

/** event_edition.status */
export const EDITION_STATUSES = ["expected", "confirmed", "past", "cancelled"] as const;
export type EditionStatus = (typeof EDITION_STATUSES)[number];

/** event_presence.role: an account (not a person) at an edition (P9e). */
export const PRESENCE_ROLES = ["exhibitor", "presenter", "delegation", "sponsor"] as const;
export type PresenceRole = (typeof PRESENCE_ROLES)[number];
