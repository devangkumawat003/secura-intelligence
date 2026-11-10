// Plain types shared by the quote → claim queries, actions and client views (no runtime deps).
import type { ClaimDraftProblem } from "../../rules/claim-types";
import type { ProofCounts } from "../../rules/fact-words";
import type { ClaimType, Confidence, DatePrecision, DfrStage, Stance } from "../../rules/vocab";

/** An organisation or person a claim can be about. */
export type SubjectOption = { id: string; name: string; detail: string | null };

/** A claim offered for "add to existing" or shown as a possible duplicate. */
export type ClaimOption = {
  id: string;
  claimType: ClaimType;
  accountName: string | null;
  personName: string | null;
  stage: DfrStage | null;
  eventDate: string | null;
  datePrecision: DatePrecision | null;
  /** Effective label: the override when a person set one, else computed. */
  confidence: Confidence;
  isManual: boolean;
  disputed: boolean;
  status: string;
  createdAt: string;
  /** The typed fields (vendor, count, role…), for the fact sentence. */
  value: Record<string, unknown>;
};

/** A claim_evidence row on this page, located in the snapshot (checkQuote). */
export type PageEvidence = {
  id: string;
  claimId: string;
  quote: string;
  stance: Stance;
  capturedVia: "manual" | "ai_extract";
  translation: string | null;
  createdAt: string;
  claim: ClaimOption | null;
  /** Location in the snapshot text, or null when not found. */
  range: { start: number; end: number } | null;
};

/** Highlight passed to the page viewer (structural match for its quote highlights). */
export type PageEvidenceHighlight = { id: string; start: number; end: number; stance: Stance; title: string };

/** Everything the quote panel needs for one saved page. */
export type PageQuoteContext = {
  accounts: SubjectOption[];
  people: SubjectOption[];
  /** Claims about the page's linked organisations and people, newest first. */
  claims: ClaimOption[];
  evidence: PageEvidence[];
};

export type ClaimSaved = {
  claimId: string;
  confidence: Confidence;
  isManual: boolean;
  disputed: boolean;
  /** The fact as one plain sentence (factSentence). */
  sentence: string;
  /** What the proof adds up to, for proofExplanation. */
  proof: ProofCounts;
};

export type CreateClaimResult =
  | ({ ok: true; message: string } & ClaimSaved)
  | { ok: false; kind: "invalid"; message: string; problems: ClaimDraftProblem[] }
  | { ok: false; kind: "duplicate"; message: string; duplicates: ClaimOption[] }
  | { ok: false; kind: "evidence_failed"; message: string; claimId: string; archived: boolean }
  | { ok: false; kind: "error"; message: string };

export type AddQuoteResult = ({ ok: true; message: string } & ClaimSaved) | { ok: false; message: string };

export type SubjectSearchResult = { ok: true; hits: SubjectOption[] } | { ok: false; message: string };
export type ClaimSearchResult = { ok: true; hits: ClaimOption[] } | { ok: false; message: string };
