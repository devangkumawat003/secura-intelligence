import type { BriefQuestionKey, BriefStatus, PathType } from "../rules/vocab";
import type { AccountBriefView } from "../rules/account-brief";

export type { AccountBriefView };

export type BriefListRow = {
  id: string;
  leadId: string;
  accountId: string;
  accountName: string;
  championName: string;
  status: BriefStatus;
  stale: boolean;
  ownerName: string | null;
  nextAction: string | null;
  dueDate: string | null;
  updatedOn: string;
};

export type BriefReadinessView = { ready: boolean; problems: { code: string; message: string }[] };

export type BriefDetail = {
  id: string;
  leadId: string;
  status: BriefStatus;
  stale: boolean;
  account: { id: string; name: string };
  champion: { id: string; personId: string; name: string; title: string | null };
  answers: Record<BriefQuestionKey, string | null>;
  pathType: PathType | null;
  ownerUserId: string | null;
  ownerName: string | null;
  nextAction: string | null;
  dueDate: string | null;
  triggerClaimId: string | null;
  readyOn: string | null;
  readyBy: string | null;
  citedClaimIds: string[];
  /** Facts the pre-fill would cite now (used when marking Ready). */
  suggestedCitedClaimIds: string[];
  readiness: BriefReadinessView;
  markdown: string;
  owners: { value: string; title: string }[];
  canReady: boolean;
};

export type BriefActionResult = { ok: true; message: string; briefId?: string } | { ok: false; message: string };
