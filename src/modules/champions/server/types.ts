/**
 * View models for the champions screens (P6a). Plain, serialisable data;
 * dates are pre-formatted on the server.
 */
import type { CrmSystem } from "@/modules/crm";
import type { Confidence } from "@/modules/claims";
import type { ChampionGroupBy } from "../rules/group";
import type { BuyingRole, ChampionRole, ChampionStatus } from "../rules/vocab";

export type ActionResult = { ok: true; message: string } | { ok: false; message: string };

export const SENIORITY_LEVELS = ["agency_head", "command_staff", "unit_lead", "operator", "civilian"] as const;
export type SeniorityLevel = (typeof SENIORITY_LEVELS)[number];

export type Ref = { id: string; name: string };

// --- Person page: champion records ------------------------------------------

export type ChampionRecord = {
  id: string;
  agency: Ref;
  status: ChampionStatus;
  championRole: ChampionRole | null;
  buyingRole: BuyingRole | null;
  proof: { claimId: string; sentence: string } | null;
  ownerName: string | null;
  createdDate: string | null;
  lostReason: string | null;
};

/** A role / appearance fact about this person at an agency, maybe usable as proof. */
export type RoleFact = {
  claimId: string;
  sentence: string;
  agency: Ref;
  confidence: Confidence;
  isManual: boolean;
  /** Proven and not archived: can make a possible champion. */
  isProven: boolean;
  /** A champion record already exists for this person at this agency. */
  hasRecord: boolean;
};

export type PersonChampionsData = {
  personId: string;
  personName: string;
  records: ChampionRecord[];
  roleFacts: RoleFact[];
  /** Approver or admin: may confirm a champion or close a record. */
  canDecide: boolean;
};

// --- Person page: Champion profile -------------------------------------------

export const PROFILE_SECTIONS = [
  "person_role",
  "kundali.statement",
  "kundali.past_work",
  "kundali.team",
  "kundali.network_path",
  "appearance",
  "membership",
] as const;
export type ProfileSection = (typeof PROFILE_SECTIONS)[number];

export type ProfilePage = { id: string; title: string; url: string; publishDate: string | null };

export type ProfileItem = {
  key: string;
  section: ProfileSection;
  kind: "fact" | "appearance" | "membership";
  sentence: string;
  date: string;
  /** Status of the fact (for appearances / memberships: of their proof fact, if any). */
  confidence: Confidence | null;
  isManual: boolean;
  proofClaimId: string | null;
  pages: ProfilePage[];
};

export type ProfileGroup = { section: ProfileSection; items: ProfileItem[] };

// --- /champions table ---------------------------------------------------------

export type ChampionListParams = {
  status: ChampionStatus | null;
  buyingRole: BuyingRole | "none" | null;
  country: string | null;
  owner: string | null;
  groupBy: ChampionGroupBy;
  showClosed: boolean;
  /** S-local-15: show champions at agencies a CRM policy hides by default. */
  showCrm: boolean;
  page: number;
};

export type ChampionListRow = {
  id: string;
  person: Ref;
  agency: Ref;
  countryName: string | null;
  status: ChampionStatus;
  championRole: ChampionRole | null;
  buyingRole: BuyingRole | null;
  level: SeniorityLevel | null;
  jobTitle: string | null;
  lastChecked: string | null;
  lastCheckedAgo: string | null;
  ownerName: string | null;
  createdDate: string | null;
};

export type Option = { value: string; title: string };

export type ChampionListResult = {
  rows: ChampionListRow[];
  total: number;
  page: number;
  pageSize: number;
  isFiltered: boolean;
  countries: Option[];
  owners: Option[];
  /** S-local-15: records left out because their agency is in a CRM hidden by default. */
  hiddenCount: number;
  hiddenSystems: CrmSystem[];
};
