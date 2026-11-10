/**
 * View models for the claim page and the signal queue (P5). Plain,
 * serialisable data; dates are pre-formatted on the server.
 */
import type { ClaimType, Confidence, DfrStage, SourceTier, Stance } from "../../rules/vocab";

export const CLAIM_STATUSES = ["new", "reviewed", "archived"] as const;
export type ClaimStatus = (typeof CLAIM_STATUSES)[number];

export type PageRef = { id: string; title: string; url: string };

export type EvidenceItem = {
  id: string;
  stance: Stance;
  quote: string;
  prefix: string | null;
  suffix: string | null;
  translation: string | null;
  origin: "manual" | "ai";
  capturedBy: string | null;
  capturedDate: string | null;
  page: PageRef & { tier: SourceTier; publishDate: string | null };
  /** The root original when this page is a copy (origin_item_id). */
  copyOf: PageRef | null;
  /** How this page relates to its original: copy, translation or summary. */
  derivation: "copy" | "translation" | "summary" | null;
};

/** One independent origin (rule 9.1): pages sharing a root count once, at their best tier. */
export type OriginGroup = {
  originId: string;
  tier: SourceTier;
  root: PageRef | null;
  pages: PageRef[];
  quoteCount: number;
};

export type ConfidenceWhy = {
  /** Label recomputed in the app from the evidence shown (rule 9.1/9.2). */
  computed: Confidence;
  disputed: boolean;
  supportingOrigins: { primary: number; strong: number; weak: number };
  bestSupportingTier: SourceTier | null;
  bestContradictingTier: SourceTier | null;
  supporting: OriginGroup[];
  contradicting: OriginGroup[];
  strongOriginsToConfirm: number;
  /** "confidence v1" from rule_version; null if the claim was never recomputed. */
  ruleVersion: { rule: string; version: number; validFrom: string | null } | null;
};

export type ClaimSummary = {
  id: string;
  sentence: string;
  claimType: ClaimType;
  typeLabel: string;
  stage: DfrStage | null;
  eventDate: string | null;
  confidence: Confidence;
  computedConfidence: Confidence;
  isManual: boolean;
  disputed: boolean;
  evidenceCount: number;
  status: ClaimStatus;
};

export type TeamMember = { id: string; name: string };

/** "Set by hand by X on date" (latest audit_log row for that change). */
export type SetBy = { who: string | null; when: string | null; reason: string | null };

export type ClaimPageData = {
  id: string;
  /** The fact as one plain sentence (factSentence). */
  sentence: string;
  /** Technical: the duplicate key (shown only under "Technical details"). */
  claimKey: string | null;
  claimType: ClaimType;
  typeLabel: string;
  program: string;
  stage: DfrStage | null;
  eventDate: string | null;
  /** ISO day for the triage form (null when unset). */
  dueDateIso: string | null;
  dueDate: string | null;
  datePrecision: "day" | "month" | "year" | null;
  /** Stated event date as YYYY-MM-DD (only with its words), for the edit form. */
  eventDateIso: string | null;
  /** When it happened in plain words (factWhen): "since …" only when the page says so, else when it was seen. */
  when: string;
  /** The words on a page that state the date, with that page. */
  dateWords: { words: string; page: PageRef } | null;
  /** The typed fields as stored, for the edit form. */
  valueRaw: Record<string, unknown>;
  /** Fields a person edited: never overwritten by automation ("value", "stage", "event_date"). */
  lockedFields: string[];
  /** Who set the locked fields by hand. */
  setByHand: { fields: SetBy | null; date: SetBy | null };
  /** Pages that agree with this fact (where the date words may come from). */
  proofPages: PageRef[];
  confidence: Confidence;
  computedConfidence: Confidence;
  override: Confidence | null;
  /** Who set the status by hand and when (latest audit_log row), when visible to the viewer. */
  overrideSetBy: { who: string | null; when: string | null; reason: string | null } | null;
  disputed: boolean;
  status: ClaimStatus;
  ownerId: string | null;
  ownerName: string | null;
  nextAction: string | null;
  createdDate: string | null;
  account: { id: string; name: string } | null;
  person: { id: string; name: string } | null;
  /** Value fields as label/value pairs for display. */
  valueFields: { key: string; value: string }[];
  mergedIntoId: string | null;
  evidence: EvidenceItem[];
  why: ConfidenceWhy;
  duplicates: ClaimSummary[];
};

export type Viewer = { id: string; canOverride: boolean; roleLabel: string };

export type ClaimPageResult = { status: "found"; claim: ClaimPageData; team: TeamMember[]; viewer: Viewer } | { status: "not_found" };

// --- Signal queue -------------------------------------------------------------

export type SignalParams = {
  type: ClaimType | null;
  confidence: Confidence | null;
  unassigned: boolean;
  disputed: boolean;
  page: number;
};

export type SignalRow = {
  claimId: string;
  /** The fact as one plain sentence. */
  sentence: string;
  /** "What would make this proven", one or two plain sentences. */
  proofLine: string;
  claimType: ClaimType;
  typeLabel: string;
  stage: DfrStage | null;
  /** When it happened in plain words (factWhen). */
  when: string;
  confidence: Confidence;
  isManual: boolean;
  disputed: boolean;
  status: ClaimStatus;
  account: { id: string; name: string } | null;
  personName: string | null;
  evidenceCount: number;
  supportingOrigins: number;
  contradictingCount: number;
  hasAiEvidence: boolean;
  ageDays: number;
  ownerId: string | null;
  ownerName: string | null;
  nextAction: string | null;
  dueDate: string | null;
};

export type SignalListResult = {
  rows: SignalRow[];
  total: number;
  page: number;
  pageSize: number;
  isFiltered: boolean;
  viewerId: string;
};

export type FactsToCheckResult = { rows: SignalRow[]; total: number };

export type ActionResult = { ok: true; message: string; redirectTo?: string } | { ok: false; message: string };
