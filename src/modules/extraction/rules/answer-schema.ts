import { z } from "zod";

/**
 * One answer format for every source (P9a, owner decision 10 step 2): what a
 * person, an import file or (later) the AI hands the agency review screen.
 * Every value comes with the exact words on one page; the checker
 * (`answer-check.ts`) refuses anything else. Exported as JSON Schema for
 * outside tools (`answerSetJsonSchema()`).
 *
 * Field names are the review screen's canonical ones (no aliases here):
 * dock: vendor · model · count · site; stage: stage; money: tender.title ·
 * tender.reference · tender.deadline · tender.portal · tender.estimatedValue ·
 * grant.programme · grant.amount; people: role · proofType · championRole ·
 * contact_status (+ person); date: date ("YYYY-MM-DD" | "YYYY-MM" | "YYYY"), in the group of
 * the fact it dates.
 */
export const ANSWER_QUESTIONS = ["dock", "stage", "money", "people", "date"] as const;
export type AnswerQuestion = (typeof ANSWER_QUESTIONS)[number];

export const ANSWER_FIELDS = {
  dock: ["vendor", "model", "count", "site"],
  stage: ["stage"],
  money: ["tender.title", "tender.reference", "tender.deadline", "tender.portal", "tender.estimatedValue", "grant.programme", "grant.amount"],
  people: ["role", "proofType", "championRole", "contact_status"],
  date: ["date"],
} as const satisfies Record<AnswerQuestion, readonly string[]>;

export const ANSWER_STAGES = ["intent", "pilot", "procurement", "deployed", "expanded", "ended"] as const;
export const ANSWER_PROOF_TYPES = ["quoted", "named_in_case_study", "speaking", "filmed", "posting", "signing"] as const;
export const ANSWER_CHAMPION_ROLES = ["researching", "evaluating", "running"] as const;
/**
 * Contact status the reader may propose (reader v4, S-local-33/43; rule 9.6). "not_relevant" is a
 * person's call only. Decided on the Contact record (Confirm status), never on the account review.
 */
export const ANSWER_CONTACT_STATUSES = ["champion", "decision_maker", "drone_advocate"] as const;
/** Fields a person chooses rather than reads; the words must still justify them. */
export const CHOSEN_FIELDS = new Set<string>(["stage", "proofType", "championRole", "contact_status"]);

export const PAGE_PUBLISHERS = ["agency", "press", "weak"] as const;
export type PagePublisher = (typeof PAGE_PUBLISHERS)[number];

const url = z.url().max(2048);
const words = z.string().trim().min(1).max(300);

export const answerRowSchema = z.object({
  question: z.enum(ANSWER_QUESTIONS),
  field: z.string().trim().min(1).max(40),
  value: z.union([z.string().trim().min(1).max(500), z.number()]),
  /** Exact, contiguous words on the page at sourceUrl (≤ 300 characters). */
  words,
  /** English rendering of the words when the page is not in English (a reading aid; the words stay the proof). */
  wordsEnglish: z.string().trim().max(600).optional(),
  sourceUrl: url,
  /** Rows that make one fact share a group; a date joins its fact's group. */
  group: z.string().trim().min(1).max(60).optional(),
  /** People rows: the person's name as in people[]. */
  person: z.string().trim().min(1).max(200).optional(),
});
export type AnswerRow = z.infer<typeof answerRowSchema>;

export const answerSetSchema = z.object({
  account: z.object({
    name: z.string().trim().min(1).max(200),
    /** ISO-3166 alpha-2. */
    country: z.string().regex(/^[A-Z]{2}$/),
    /** The name exactly as the page at sourceUrl writes it. */
    nameWords: z.string().trim().min(1).max(200),
    /** The agency's English name and own website, when known (shown on the pending-name card; the English name becomes the canonical name). */
    nameEnglish: z.string().trim().max(200).optional(),
    website: z.string().trim().max(200).optional(),
    sourceUrl: url,
  }),
  /** Who published each page (default: weak, a lead to check). */
  pages: z.array(z.object({ url, publisher: z.enum(PAGE_PUBLISHERS) })).default([]),
  people: z
    .array(
      z.object({
        name: z.string().trim().min(1).max(200),
        /** The page that names them, exactly as written. */
        sourceUrl: url,
        title: z.string().trim().min(1).max(200).optional(),
      }),
    )
    .default([]),
  answers: z.array(answerRowSchema).max(500),
  /** What the sources do not say, so a reviewer knows it was looked for. */
  notStated: z
    .array(z.object({ question: z.enum(ANSWER_QUESTIONS), field: z.string().trim().min(1).max(40), reason: z.string().trim().min(1).max(300) }))
    .default([]),
});
export type AnswerSet = z.infer<typeof answerSetSchema>;

/** A file holds one set, a list of sets, or `{ "sets": [...] }`. */
export const answerFileSchema = z
  .union([answerSetSchema, z.array(answerSetSchema), z.object({ sets: z.array(answerSetSchema) })])
  .transform((v): AnswerSet[] => (Array.isArray(v) ? v : "sets" in v ? v.sets : [v]));

export const ANSWER_FILE_MAX_SETS = 100;
export const ANSWER_FILE_MAX_BYTES = 5 * 1024 * 1024;

/** The format as JSON Schema, for the owner's research pipeline and the AI. */
export function answerSetJsonSchema(): Record<string, unknown> {
  return z.toJSONSchema(z.object({ sets: z.array(answerSetSchema) }), { target: "draft-2020-12" }) as Record<string, unknown>;
}
