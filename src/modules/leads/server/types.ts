import type { LeadCloseReason, LeadMissingPart, LeadStatus, NotApproachableReason } from "@/modules/leads";

export type LeadChampionView = {
  championId: string;
  personId: string;
  name: string;
  title: string | null;
  /** Contact status (9.6, S-local-33); null = Not checked yet. */
  contactStatus: "champion" | "decision_maker" | "drone_advocate" | "not_relevant" | null;
  email: string | null;
  approachable: boolean;
  reasons: NotApproachableReason[];
};

/** An agency and how it stands against rule 9.12. */
export type LeadCandidateView = {
  accountId: string;
  name: string;
  countryName: string | null;
  tier: number | null;
  /** The anchor dock fact (Proven, DJI), if any. */
  dock: { claimId: string; sentence: string; when: string | null } | null;
  champions: LeadChampionView[];
  missing: LeadMissingPart[];
  isCandidate: boolean;
};

export type LeadView = {
  id: string;
  accountId: string;
  accountName: string;
  /** Null only on a row disqualified while the account was never an MQL (S-local-69). */
  championId: string | null;
  championName: string | null;
  status: LeadStatus;
  qualifiedBy: string | null;
  qualifiedOn: string;
  disqualifyReason: LeadCloseReason | null;
  disqualifyNote: string | null;
  disqualifiedBy: string | null;
  disqualifiedOn: string | null;
  brief: { id: string; status: "draft" | "ready" | "archived"; stale: boolean } | null;
  dockSentence: string | null;
  /** FR-LOOP-6: why an open lead is flagged for re-check (empty when it is not). */
  recheck: LeadRecheckReason[];
};

export type LeadRecheckReason = "dock_not_proven" | "champion_lost" | "champion_not_verified";

export type LeadsPageView = {
  leads: LeadView[];
  candidates: LeadCandidateView[];
  almost: LeadCandidateView[];
  canQualify: boolean;
};

export type LeadActionResult = { ok: true; message: string; leadId?: string } | { ok: false; message: string };
