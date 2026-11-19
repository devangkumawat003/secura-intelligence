import type { CrmSystem } from "@/modules/crm";
import type { TenderInsights } from "../rules/insights";
import type { DockWords, TenderLane, TenderLifecycle } from "../rules/vocab";

/** One register tender on the board (plain props for the client view). */
export type TenderRow = {
  id: string;
  sourceItemId: string;
  register: string;
  reference: string | null;
  title: string;
  buyerName: string;
  country: string | null;
  countryName: string | null;
  lifecycle: TenderLifecycle | null;
  lane: TenderLane;
  daysLeft: number | null;
  publishedOn: string | null;
  deadlineAt: string | null;
  awardedOn: string | null;
  contractEnd: string | null;
  amount: number | null;
  currency: string | null;
  cpvCodes: string[];
  supplierNames: string[];
  dockWords: DockWords[];
  parsedBy: "code" | "ai_suggestion";
  firstSeenAt: string;
  url: string;
  accountId: string | null;
  accountName: string | null;
  tier: number | null;
  crmSystems: CrmSystem[];
  nameStatus: string | null;
  bidId: string | null;
  bidStage: string | null;
  /** Low relevance (no drone words, or the relevance check scored it 0–1) or dismissed by a person: hidden unless "Show hidden". */
  hidden: boolean;
  hiddenWhy: "low_relevance" | "dismissed" | null;
  /** The relevance check's one-line reason (shown when hidden). */
  relevanceReason: string | null;
  /** The register's own title when `title` is its English translation. */
  titleOriginal: string | null;
  /** Every notice of this procedure, newest first (TED publishes a notice, then its update or award). */
  notices: { id: string; sourceItemId: string; url: string; title: string; publishedOn: string | null }[];
};

/** A tender the reader or the Researcher found on a page that is not a register notice. */
export type OtherTenderFind = {
  key: string;
  sourceItemId: string;
  pageTitle: string | null;
  title: string | null;
  deadline: string | null;
  portal: string | null;
  estimatedValue: string | null;
  accountId: string | null;
  accountName: string | null;
  pendingName: string | null;
  origin: string;
  status: string;
};

export const TENDER_VIEWS = ["all", "act_now", "bid_pending", "planning", "unmatched", "added"] as const;
export type TenderView = (typeof TENDER_VIEWS)[number];
export const TECH_FILTERS = ["all", "any", "DJI", "Skydio", "Flock Safety", "BRINC", "Axon", "Percepto", "none"] as const;
export type TechFilter = (typeof TECH_FILTERS)[number];

export type TenderFilters = {
  /** The column a phone shows, or an old ?lane= link's column to scroll to. */
  lane: TenderLane | "all";
  view: TenderView;
  country: string | null;
  accounts: "all" | "in" | "out";
  tech: TechFilter;
  source: "all" | "integration" | "ai";
  showHidden: boolean;
  q: string;
  /** `?record=<notice id>`: open exactly this tender (from a Next step, a search result or a link). */
  record: string | null;
};

export type TendersPage = {
  rows: TenderRow[];
  total: number;
  insights: TenderInsights;
  countries: { code: string; name: string; count: number }[];
  others: OtherTenderFind[];
  truncated: boolean;
  hiddenCount: number;
  /** Procedures per quick view (all filters except the view itself). */
  viewCounts: Record<TenderView, number>;
  canBid: boolean;
};

export type TenderActionResult = { ok: boolean; message: string; id?: string };
