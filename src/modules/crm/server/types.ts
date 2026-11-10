import type { SuppressPolicy } from "../rules/suppression-policy";
import type { CrmKind, CrmStatus, CrmSystem, LinkType, PathStrength, WarmPathStatus } from "../rules/vocab";
import type { CrmSyncMode } from "./systems";

export type { CrmSyncMode };

export type NamedRef = { id: string; name: string };

/** One suggested (or used) way in, as the cards show it. */
export type WarmPathView = {
  id: string;
  targetAccountId: string;
  linkType: LinkType;
  strength: PathStrength;
  words: string;
  status: WarmPathStatus;
  targetPerson: NamedRef | null;
  connectorAccount: NamedRef | null;
  connectorPerson: NamedRef | null;
  /** Formatted date. */
  firstSeen: string;
  decidedBy: string | null;
  decidedOn: string | null;
  reason: string | null;
};

/** The agency's own row in one CRM (it is a customer / partner / prospect there). */
export type CrmLinkView = {
  id: string;
  system: CrmSystem;
  systemLabel: string;
  kind: CrmKind;
  status: CrmStatus;
  crmName: string;
  accountManager: string | null;
  pod: string | null;
  industry: string | null;
  lastSynced: string;
};

/** A CRM row with a similar name, waiting for a person: "Is this agency X in FlytForce?" */
export type CrmCandidateView = {
  id: string;
  system: CrmSystem;
  systemLabel: string;
  kind: CrmKind;
  status: CrmStatus;
  crmName: string;
  domain: string | null;
  country: string | null;
  score: number;
};

export type WaysInView = {
  paths: WarmPathView[];
  links: CrmLinkView[];
  candidates: CrmCandidateView[];
  /** "Happy to give references", shown when the agency is a live customer somewhere. */
  reference: { ok: boolean; by: string | null; on: string | null } | null;
  /** Without a DFR profile there is no path_in to fill. */
  hasProfile: boolean;
};

export type CrmSyncStatus = {
  system: CrmSystem;
  label: string;
  mode: CrmSyncMode;
  enabled: boolean;
  switchChangedBy: string | null;
  switchChangedOn: string | null;
  policy: SuppressPolicy;
  hideByDefault: boolean;
  policyChangedBy: string | null;
  policyChangedOn: string | null;
  lastRun: {
    status: "running" | "succeeded" | "failed" | "skipped";
    startedAt: string;
    finishedAt: string | null;
    rowsIn: number | null;
    rowsOut: number | null;
    error: string | null;
  } | null;
  counts: { customers: number; partners: number; prospects: number; contacts: number; matched: number; candidates: number; unmatched: number };
  /** Approver or admin: may switch the sync, change the policy and run it now. */
  canManage: boolean;
};

export type CrmActionResult = { ok: true; message: string } | { ok: false; message: string };
