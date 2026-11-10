// Plain types and constants for the resolve queue (P4, PRD 6.6 steps 3–5).
// Safe to import from client components: no server code here.
import type { AccountKind, AgencyType } from "@/modules/accounts";

export const MENTION_KINDS = ["account", "person", "event"] as const;
export type MentionKind = (typeof MENTION_KINDS)[number];

/** Queue statuses: `review` (best score 0.4–0.6+) and `proposed` (shown as "New"). */
export const QUEUE_STATUSES = ["review", "proposed"] as const;
export type QueueStatus = (typeof QUEUE_STATUSES)[number];

/**
 * G.5 matching thresholds, mirrored from the SQL in
 * 20261029140400_p3_5_rpcs.sql / 20261029160000_p4_mentions_resolve.sql.
 * Below SUGGEST_MIN a record is not suggested; above STRONG_MATCH creating
 * a new record needs an audited reason (FR-ACCT-9).
 */
export const SUGGEST_MIN = 0.4;
export const STRONG_MATCH = 0.6;

export const QUEUE_PAGE_SIZE = 25;
export const QUEUE_MAX_PAGE_SIZE = 50;

export const EVENT_CADENCES = ["annual", "biennial", "irregular", "one_off"] as const;
export type EventCadence = (typeof EVENT_CADENCES)[number];
export const EVENT_TYPES = ["conference", "expo", "webinar", "roundtable", "summit"] as const;
export type EventType = (typeof EVENT_TYPES)[number];

export type ResolveQueueParams = {
  kind: MentionKind | null;
  status: QueueStatus | null;
  page: number;
  /** Rows per page (default QUEUE_PAGE_SIZE, at most QUEUE_MAX_PAGE_SIZE). */
  pageSize?: number;
};

/** Context fields recorded with the mention (country, year, email, …). */
export type MentionContext = {
  country: string | null;
  year: number | null;
  email: string | null;
  domain: string | null;
  title: string | null;
};

export type Candidate = {
  /** The record to link to: account, person or event edition. Null for an event series without that year's edition. */
  targetId: string | null;
  label: string;
  /** Matched alias, current job, or edition. */
  detail: string | null;
  score: number;
  /** Events only: the series, so "create this year's edition" can start from it. */
  seriesId?: string;
};

export type AccountRef = { id: string; name: string };

export type QueueMention = {
  id: string;
  kind: MentionKind;
  rawText: string;
  prefix: string | null;
  suffix: string | null;
  context: MentionContext;
  status: QueueStatus;
  matchScore: number | null;
  createdAt: string;
  candidates: Candidate[];
  /** Accounts: suggested agency type from the name (owner confirms). */
  suggestedAgencyType: AgencyType | null;
  /** Events: name without the year, and the year (context or text). */
  eventName: string | null;
  eventYear: number | null;
};

export type QueueGroup = {
  sourceItemId: string | null;
  title: string;
  url: string | null;
  publisher: string | null;
  /** Organisations already linked from other mentions on the same page. */
  pageAccounts: AccountRef[];
  mentions: QueueMention[];
};

export type ResolveQueueResult = {
  groups: QueueGroup[];
  /** Mentions matching the filters. */
  total: number;
  /** Everything waiting, ignoring filters (H1 count). */
  waiting: number;
  page: number;
  pageSize: number;
};

/** One card in To do › Match names: a waiting name with the page it came from. */
export type MatchCard = {
  mention: QueueMention;
  page: { id: string | null; title: string; publisher: string | null };
  /** Organisations already matched on the same page (people: "Where does this person work?"). */
  pageAccounts: AccountRef[];
};

export type MatchCardsResult = { cards: MatchCard[]; total: number };

// ---------------------------------------------------------------------------
// Actions
// ---------------------------------------------------------------------------

export type ResolveActionResult =
  | { ok: true; message: string }
  | { ok: false; message: string; code?: "strong_match" | "invalid" };

export type AccountOption = { id: string; name: string; detail: string | null };
export type PersonOption = { id: string; name: string; detail: string | null };
export type EventSeriesOption = {
  id: string;
  name: string;
  detail: string | null;
  editions: { id: string; label: string; year: number | null }[];
};

export type CreateOrganisationInput = {
  mentionId: string;
  kind: AccountKind;
  canonicalName: string;
  nativeName?: string;
  country?: string;
  domain?: string;
  parentId?: string;
  agencyType?: AgencyType;
  reason?: string;
};

export type CreatePersonInput = {
  mentionId: string;
  fullName: string;
  nativeName?: string;
  country?: string;
  linkedinUrl?: string;
  reason?: string;
  employment?: {
    accountId: string;
    title?: string;
    titleNative?: string;
    unit?: string;
    verifiedNow: boolean;
  };
};

export type CreateEventInput = {
  mentionId: string;
  series:
    | { mode: "existing"; seriesId: string }
    | {
        mode: "new";
        name: string;
        cadence: EventCadence;
        eventType?: EventType;
        usualMonth?: number;
        usualCity?: string;
        usualCountry?: string;
      };
  editionLabel: string;
  year?: number;
  startDate?: string;
  endDate?: string;
  city?: string;
  country?: string;
};
