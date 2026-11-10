import type { AnswerQuestion } from "@/modules/extraction";

/** One refused row of an import, in plain words. */
export type ResearchRejectedRow = {
  question: AnswerQuestion;
  field: string;
  value: string;
  reason: string;
  detail: string | null;
};

export type ResearchSetStatus = "proposed" | "waiting_for_match" | "no_pages" | "nothing_to_propose";

/** What happened to one agency's answer set. */
export type ResearchSetResult = {
  name: string;
  country: string;
  status: ResearchSetStatus;
  accountId: string | null;
  accountName: string | null;
  pagesSaved: number;
  pagesFailed: { url: string; message: string }[];
  /** Answers now waiting on the agency review screen (new or already there). */
  proposed: number;
  rejected: ResearchRejectedRow[];
  peopleMatched: string[];
  /** People marked on their page, waiting in To do › Match names. */
  peopleWaiting: string[];
  notStated: number;
};

export type ResearchImportResult =
  | { ok: true; message: string; sets: ResearchSetResult[] }
  | { ok: false; message: string };
