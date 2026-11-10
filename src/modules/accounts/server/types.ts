/**
 * View models the accounts UI receives from server/queries.ts. Plain,
 * serialisable data (dates pre-formatted on the server so client and server
 * render the same text).
 */
import type { AgencyType } from "../rules/agency-type";
import type { ScubaPart, ScubaValue } from "../rules/scuba";
import type { Confidence, DfrStage } from "@/modules/claims";
import type { CrmSystem, WayIn } from "@/modules/crm";
import type { LevelSource, SeniorityLevel } from "@/modules/people";

export const ACCOUNT_KINDS = [
  "agency",
  "parent_body",
  "si",
  "dsp",
  "vendor",
  "association",
  "enterprise",
  "other",
] as const;
export type AccountKind = (typeof ACCOUNT_KINDS)[number];

// Stage and owner are not sortable: text order would not be the stage ladder or the person's name.
export const ACCOUNT_SORTS = ["tier", "name", "last_claim", "added", "country", "type", "facts", "pending"] as const;
export type AccountSort = (typeof ACCOUNT_SORTS)[number];
/** Quick views above the table (S-local-18). */
export const ACCOUNT_VIEWS = ["ready", "new", "pending", "not_researched", "vendor_unknown"] as const;
export type AccountView = (typeof ACCOUNT_VIEWS)[number];
/** Lead funnel steps; each includes the ones before it (qualified = a qualified lead). */
export const FUNNEL_STEPS = ["facts", "dji", "champion", "tier12", "qualified"] as const;
export type FunnelStep = (typeof FUNNEL_STEPS)[number];

/** Parsed `/accounts` search params. `"none"` = the value is not set yet. */
export type AccountListParams = {
  q: string;
  country: string | null;
  kind: AccountKind | null;
  agencyType: AgencyType | null;
  stage: DfrStage | "none" | null;
  tier: "1" | "2" | "3" | "none" | null;
  /** P6c: any way in / warm path / nearby customer / set by hand / none. */
  wayIn: "any" | "warm" | "nearby" | "set" | "none" | null;
  /** S-local-15: in a CRM (any / a named one / none). Setting it also shows hidden agencies. */
  crm: "any" | "none" | CrmSystem | null;
  /** Show agencies a CRM policy hides by default. */
  showCrm: boolean;
  sort: AccountSort;
  /** Null = the column's natural direction (names A→Z, dates and counts newest/most first). */
  dir: "asc" | "desc" | null;
  view: AccountView | null;
  has: FunnelStep | null;
  /** S-local-19: list top-level accounts with their units nested. */
  group: "parent" | null;
  page: number;
  pageSize: number;
  /** Show agencies set to Never (hidden by default). */
  showBlocked: boolean;
};

export const RESEARCH_STATUSES = ["not_researched", "researching", "researched"] as const;
export type ResearchStatus = (typeof RESEARCH_STATUSES)[number];

export type AccountListRow = {
  id: string;
  name: string;
  nativeName: string | null;
  kind: AccountKind;
  agencyType: AgencyType | null;
  countryCode: string | null;
  countryName: string | null;
  stage: DfrStage | null;
  stageStale: boolean;
  tier: number | null;
  score: number | null;
  tierIsManual: boolean;
  /** At least one SCUBA part was set by hand. */
  tierHasHandParts: boolean;
  /** No accepted fact yet: show "Not researched yet" instead of a tier. */
  hasFacts: boolean;
  researchStatus: ResearchStatus;
  blockStrength: "block" | "never" | null;
  claimCount: number;
  lastClaimDate: string | null;
  lastClaimAgo: string | null;
  ownerName: string | null;
  /** P6c: "Way in" column. */
  wayIn: WayIn | null;
  /** S-local-15: "In FlytForce" chips. */
  crmSystems: CrmSystem[];
  /** S-local-18. */
  addedOn: string | null;
  addedAgo: string | null;
  openAnswers: number;
  djiDockProven: boolean;
  /** S-local-30: the parent body has a Proven DJI dock. Context only, never counted. */
  parentDjiDock: boolean;
  /** "Dock vendor" column (owner, 3 Nov 2026): DJI first, Unknown last. */
  dockVendors: { vendor: string; confidence: Confidence }[];
  /** S-local-19: direct units and their roll-ups. */
  childCount: number;
  childrenPending: number;
  childrenDji: number;
  childrenBestTier: number | null;
  /** Group by parent with filters: how many units below matched (null otherwise). */
  matchedUnits: number | null;
};

/** S-local-18: the top of the Accounts page. */
export type AccountOverview = {
  funnel: { universe: number; researched: number; dji: number; champion: number; tier12: number; qualified: number };
  needs: { pendingReview: number; new7d: number; stageStale: number; noOwner: number; notResearched: number };
  byStage: { key: string; n: number }[];
  byTier: { key: string; n: number }[];
  byCountry: { key: string; name: string; n: number }[];
  otherCountries: number;
  addedWeekly: { week: string; n: number }[];
  hiddenCrm: number;
  /** Meets the lead rule (9.12) and has no open lead: the Leads page's own list. */
  readyToQualify: number;
};

export type AccountListResult = {
  rows: AccountListRow[];
  total: number;
  page: number;
  pageSize: number;
  /** True when any filter or search is applied. */
  isFiltered: boolean;
  /** S-local-15: agencies left out because they are in a CRM hidden by default, and which CRMs. */
  hiddenCount: number;
  hiddenSystems: CrmSystem[];
};

export type CountryOption = { code: string; name: string };

export type AccountRef = { id: string; name: string; kind: AccountKind };

export type AccountCore = {
  id: string;
  name: string;
  nativeName: string | null;
  kind: AccountKind;
  countryCode: string | null;
  countryName: string | null;
  region: string | null;
  domain: string | null;
  parent: AccountRef | null;
  aliases: { alias: string; type: string; language: string | null }[];
  ownerName: string | null;
  hasOwner: boolean;
  agencyType: AgencyType | null;
  sizeBand: string | null;
  tier: number | null;
  computedTier: number | null;
  fitOverride: number | null;
  score: number | null;
  stage: DfrStage | null;
  /** When the stage holds, in `factWhen` words ("since May 2026" / "seen in an article from …"). */
  stageWhen: string | null;
  stageStale: boolean;
  anchorClaimId: string | null;
  claimCount: number;
  lastClaimDate: string | null;
  lastClaimAgo: string | null;
  championCount: number;
  /** Has a DFR profile (agency type set), so it can be scored. */
  hasProfile: boolean;
  scuba: ScubaView | null;
  /** At least one accepted fact (not set aside). Without one, the tier reads "Not researched yet". */
  hasFacts: boolean;
  researchStatus: ResearchStatus;
  researchedOn: string | null;
  /** Open research answers waiting on the agency review screen. */
  openAnswers: number;
  /** Active block on this organisation (owner decision 6). */
  block: { blockId: string; strength: "block" | "never" } | null;
  /** P6c: a way in set by hand, a warm path, a nearby customer, or nothing. */
  wayIn: WayIn | null;
  /** S-local-15: the CRMs this organisation exists in. */
  crmSystems: CrmSystem[];
};

export type ScubaPartView = {
  part: ScubaPart;
  /** Value shown: the hand value when set, else the suggestion; null = not checked yet. */
  value: ScubaValue | null;
  reason: string | null;
  suggestedValue: ScubaValue | null;
  suggestedReason: string | null;
  setByHand: { by: string; on: string | null; reason: string } | null;
};

export type ScubaView = {
  parts: ScubaPartView[];
  total: number | null;
  tier: number | null;
  pathIn: string | null;
  nextStep: string | null;
  checkedOn: string | null;
};

export type EvidenceView = {
  id: string;
  /** Saved page id (two quotes from one page = one source). */
  sourceId: string;
  sourcePublisher: string | null;
  quote: string;
  translation: string | null;
  stance: "supports" | "contradicts";
  origin: "manual" | "ai";
  sourceTitle: string | null;
  sourceUrl: string;
  sourceTier: "primary" | "strong" | "weak";
  publishDate: string | null;
};

export type ClaimView = {
  id: string;
  claimType: string;
  stage: DfrStage | null;
  confidence: Confidence;
  computedConfidence: Confidence;
  isManual: boolean;
  disputed: boolean;
  /** Stated event date (display), only when a page states it in words. */
  eventDate: string | null;
  /** Stated event date (ISO day) and precision. */
  eventDateIso: string | null;
  datePrecision: "day" | "month" | "year" | null;
  /** The known date (stated, else seen; ISO day), for stage comparisons. */
  knownDateIso: string | null;
  /** When it happened, in `factWhen` words; null when nothing dates it. */
  when: string | null;
  /** The fact as one plain sentence (`factSentence`, no date in it). */
  sentence: string;
  summary: string | null;
  evidenceCount: number;
  contradictingCount: number;
  bestQuote: EvidenceView | null;
  contradictingQuote: EvidenceView | null;
  /** Origin of the best quote (FR-AIC-6). */
  origin: "manual" | "ai" | null;
  /** dock_deployment value when present. */
  dockVendor: string | null;
  /** dock_deployment values, for the disagreement band. */
  dock: { vendor: string | null; model: string | null; count: number | null; site: string | null } | null;
  /** Raw value (for the plain fact sentence). */
  value: Record<string, unknown>;
  /** Every quote on the fact, in capture order. */
  proof: EvidenceView[];
};

/** A Likely stage claim newer than the anchor (rule 9.3: shown, labelled, never sets the stage). */
export type LikelyStage = { claimId: string; label: string };

export type DockStanding = (
  | { kind: "dji_confirmed"; label: string }
  | { kind: "dji_unconfirmed"; label: string }
  | { kind: "competitor"; label: string }
  | { kind: "other_vendor"; label: string }
  | { kind: "none"; label: string }
) & {
  /** "Dock vendor" at a glance (owner, 3 Nov 2026): each vendor once at its best confidence. */
  vendors?: { vendor: string; confidence: Confidence }[];
};

export type PersonView = {
  employmentId: string;
  personId: string;
  name: string;
  nativeName: string | null;
  title: string | null;
  titleNative: string | null;
  unit: string | null;
  /** Seniority level of this job; null = level not known. */
  level: SeniorityLevel | null;
  levelSource: LevelSource | null;
  lastVerified: string | null;
  /** Champion status at this account, when they have a record that is not lost. */
  championStatus: "candidate" | "engaged" | "champion" | null;
};

/** People grouped by level, agency head first; `level: null` = "Level not known" (last). */
export type PeopleGroup = { level: SeniorityLevel | null; people: PersonView[] };

export type RelationshipView = {
  id: string;
  relType: string;
  direction: "out" | "in";
  other: AccountRef;
  since: string | null;
  until: string | null;
};

export type AccountRelations = {
  accountId: string;
  parent: AccountRef | null;
  children: AccountRef[];
  links: RelationshipView[];
  /** Approver or admin: may set, change or remove the parent (FR-ACCT-2). */
  canChangeParent: boolean;
  /** The last time a person set or removed the parent on screen ("Set by hand by X on date"). */
  parentSetBy: { name: string; date: string } | null;
};
