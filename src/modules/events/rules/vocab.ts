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

/** event_presence.role: an account (not a person) at an edition (P9e; organiser S-local-58). */
export const PRESENCE_ROLES = ["exhibitor", "presenter", "delegation", "sponsor", "organiser"] as const;
export type PresenceRole = (typeof PRESENCE_ROLES)[number];

/** event_appearance.review_status / event_presence.review_status (S-local-63): research rows start pending; undone rows are hidden. */
export const REVIEW_STATUSES = ["pending", "kept", "undone"] as const;
export type ReviewStatus = (typeof REVIEW_STATUSES)[number];

/** event_participation.decision (S-local-38): our Go/No-Go for an edition. */
/** event_participation.decision (S-local-38; `maybe` S-local-60): Attending Not set / Yes / Maybe / No. */
export const PARTICIPATION_DECISIONS = ["undecided", "go", "maybe", "no_go"] as const;
export type ParticipationDecision = (typeof PARTICIPATION_DECISIONS)[number];

/** event_series.segments (S-local-60): our two markets. DFR = drone first responder (public safety), SSP = security service providers. */
export const EVENT_SEGMENTS = ["dfr", "ssp"] as const;
export type EventSegment = (typeof EVENT_SEGMENTS)[number];

/** event_participation.kind (S-local-38): how we take part. */
export const PARTICIPATION_KINDS = ["visit", "exhibit", "talk", "sponsor", "not_attending"] as const;
export type ParticipationKind = (typeof PARTICIPATION_KINDS)[number];

/** event_meeting.status (S-local-38). */
export const MEETING_STATUSES = ["planned", "held", "cancelled"] as const;
export type MeetingStatus = (typeof MEETING_STATUSES)[number];

/** event_series.cadence and event_series.event_type. */
export const SERIES_CADENCES = ["annual", "biennial", "irregular", "one_off"] as const;
export type SeriesCadence = (typeof SERIES_CADENCES)[number];
export const EVENT_TYPES = ["conference", "expo", "webinar", "roundtable", "summit"] as const;
export type EventType = (typeof EVENT_TYPES)[number];

/** event_session.topics (S-local-105 drone topics; S-local-110 adds three non-drone topics, owner 23 Nov 2026). */
export const DRONE_SESSION_TOPICS = ["drones", "dfr", "docked_drones", "drone_autonomy", "public_safety_drones", "security_drones", "counter_drone"] as const;
export const OTHER_SESSION_TOPICS = ["remote_monitoring", "ai_video_analytics", "perimeter_critical_infrastructure"] as const;
export const SESSION_TOPICS = [...DRONE_SESSION_TOPICS, ...OTHER_SESSION_TOPICS] as const;
export type SessionTopic = (typeof SESSION_TOPICS)[number];

/** A session counts as a drone session when any of its topics is a drone topic. */
export function isDroneSession(topics: readonly string[]): boolean {
  return topics.some((t) => (DRONE_SESSION_TOPICS as readonly string[]).includes(t));
}
