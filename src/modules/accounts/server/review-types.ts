/**
 * View models for the agency review screen (`/accounts/[id]/review`) and the
 * review queue. Plain, serialisable data; dates formatted on the server.
 */
import type { Confidence } from "@/modules/claims";
import type { Disagreement } from "../rules/disagreements";
import type { AnswerOrigin, DraftProblem, Gap, ReviewQuestion, VerifierReasonCode, VerifierVerdict } from "../rules/answers";
import type { ResearchStatus } from "./types";

export type EditKind = "text" | "number" | "stage" | "date" | "proofType" | "championRole" | "vendor";

export type ReviewAnswerView = {
  id: string;
  /** Canonical field name (see rules/answers.ts). */
  field: string;
  value: string;
  words: string;
  /** English rendering of the words when the page is not in English (a reading aid). */
  wordsEnglish: string | null;
  verdict: VerifierVerdict | null;
  verifierNote: string | null;
  /** The second reader's reason for Wrong / Not supported (S-local-59). */
  verifierReason: VerifierReasonCode | null;
  origin: AnswerOrigin;
};

export type ReviewPageView = {
  title: string;
  url: string;
  /** The saved page inside the app. */
  href: string;
  tier: "primary" | "strong" | "weak";
  /** "seen in an article from …" / "seen on a page saved …". */
  seen: string | null;
  /** The saved page's id (translation runs are logged against it). */
  sourceItemId: string;
  /** True when the page is known to be in English (no Translate offered). */
  english: boolean;
};

export type ReviewGroupView = {
  key: string;
  question: ReviewQuestion;
  /** One line naming the proposed fact ("DJI · Dock 2 · 3 · Santarém"). */
  summary: string;
  answers: ReviewAnswerView[];
  date: ReviewAnswerView | null;
  page: ReviewPageView | null;
  origin: AnswerOrigin;
  verdict: VerifierVerdict | null;
  personId: string | null;
  personName: string | null;
  /** A people suggestion with no person yet: a first guess at the name for "Who is this?" (a person confirms it). */
  personGuess: string | null;
  /** Every open answer id in the group (the fact's rows and its date). */
  answerIds: string[];
  /** Why it cannot be accepted as it is; null when it can. */
  blocker: { problem: DraftProblem; message: string } | null;
  /** The date cannot be added (different page): it stays open. */
  dateLeftOpen: boolean;
  conflict: boolean;
  agreed: boolean;
  /** Fields a person can fix before accepting. */
  /** `options`: for a dock's vendor, the vendors the saved page names plus Unknown. */
  editable: { field: string; value: string; kind: EditKind; options?: string[] }[];
};

export type KnownFactView = {
  id: string;
  sentence: string;
  when: string | null;
  confidence: Confidence;
  disputed: boolean;
};

export type ReviewQuestionView = {
  question: ReviewQuestion;
  known: KnownFactView[];
  groups: ReviewGroupView[];
};

export type ScoreSnapshot = { tier: 1 | 2 | 3 | null; fit: number | null; intent: number | null };

export type AgencyReviewView = {
  account: { id: string; name: string; countryName: string | null; researchStatus: ResearchStatus; researchedOn: string | null };
  questions: ReviewQuestionView[];
  /** Disagreements; a side whose fact id starts with "answer:" is a new answer (no fact page yet). */
  contradictions: Disagreement[];
  gaps: Gap[];
  /** Score from accepted facts, and with every buildable new answer accepted; null without a DFR profile. */
  impact: { before: ScoreSnapshot; after: ScoreSnapshot } | null;
  openCount: number;
};

export type AgencyReviewLookup =
  | { status: "found"; review: AgencyReviewView }
  | { status: "merged"; winnerId: string }
  | { status: "not_found" };

export type ReviewQueueRow = {
  accountId: string;
  name: string;
  countryCode: string | null;
  countryName: string | null;
  openAnswers: number;
  /** Answers about docks or stage (they can make a lead). */
  leadAnswers: number;
  /** Answers the second reader flagged as wrong or not supported. */
  flaggedAnswers: number;
  oldestAt: string;
  oldest: string | null;
};

export type ReviewQueuePage = { rows: ReviewQueueRow[]; total: number; page: number; pageSize: number };
