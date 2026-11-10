/**
 * The real seed's data contract (P6d 1.6, owner decision 10): one agency =
 * its pages, the names to match, and **proposals** in the agency review
 * screen's shape (`research_answer`): one row per field, each with the exact
 * words on one saved page. Nothing becomes a fact until a person accepts it
 * on /accounts/[id]/review. Checked by check-drafts.ts before loading.
 */
import { z } from "zod";

export const publisherSchema = z.enum(["agency", "press", "weak"]);
export const pageSchema = z.object({ url: z.url(), publisher: publisherSchema });

export const answerSchema = z.object({
  /** Rows with the same group make one proposed fact (a date row joins its group). */
  group: z.string().min(1),
  question: z.enum(["dock", "stage", "money", "people", "date"]),
  field: z.string().min(1),
  value: z.union([z.string(), z.number()]),
  /** Exact words on the page (≤ 300 characters), checked again against the saved text. */
  words: z.string().min(1).max(300),
  url: z.url(),
  /** People rows: the person's name as in people[]. */
  person: z.string().optional(),
});

export const agencySeedSchema = z.object({
  key: z.string().min(1),
  canonicalName: z.string().min(1),
  nativeName: z.string().nullable().optional(),
  /** The organisation's name exactly as `namePage` writes it. */
  nameAsWritten: z.string().min(1),
  namePage: z.url(),
  kind: z.enum(["agency", "enterprise"]),
  agencyType: z.enum(["police_local", "police_national", "fire", "ministry_of_interior"]).nullable().optional(),
  country: z.string().regex(/^[A-Z]{2}$/),
  pages: z.array(pageSchema).min(1),
  /** Saved but not read: they wait in To do › Read new pages. */
  unreadPages: z.array(pageSchema).default([]),
  /** Blocked before its pages are saved. */
  block: z
    .object({
      target: z.enum(["website", "name"]),
      strength: z.enum(["block", "never"]),
      reason: z.enum(["competitor", "not_relevant", "other"]),
      note: z.string(),
    })
    .nullable()
    .optional(),
  /** Names marked on a page and left for To do › Match names. */
  openNames: z.array(z.object({ url: z.url(), text: z.string().min(1), kind: z.enum(["account", "person"]) })).default([]),
  people: z.array(z.object({ name: z.string().min(1), namePage: z.url(), title: z.string().min(1) })).default([]),
  answers: z.array(answerSchema),
  /** What was left out and why (never loaded). */
  notes: z.array(z.string()).default([]),
});

export type AgencySeed = z.infer<typeof agencySeedSchema>;
export type SeedAnswer = z.infer<typeof answerSchema>;
export type SeedPage = z.infer<typeof pageSchema>;
