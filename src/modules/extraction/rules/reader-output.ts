import { z } from "zod";
import {
  ANSWER_CHAMPION_ROLES,
  ANSWER_FIELDS,
  ANSWER_PROOF_TYPES,
  ANSWER_QUESTIONS,
  ANSWER_STAGES,
  answerSetSchema,
  type AnswerSet,
} from "./answer-schema";
import { VERIFIER_REASONS } from "./verifier-input";

/**
 * What the page reader and the second reviewer return (P10a), as Zod schemas
 * and as the strict JSON Schema handed to the model. Closed vocabularies only
 * (FR-SIG-12); anything else is rejected before review. Pure.
 */

const str = (max: number) => z.string().max(max);
const allFields = [...new Set(Object.values(ANSWER_FIELDS).flat())] as [string, ...string[]];

export const readerAnswerSchema = z.object({
  question: z.enum(ANSWER_QUESTIONS),
  field: z.enum(allFields),
  value: z.union([z.string().max(500), z.number()]),
  words: str(300),
  /** English rendering of `words` when the page is not in English; null when it is. A reading aid, never the proof. */
  wordsEnglish: z.string().max(600).nullable(),
  group: z.string().max(60).nullable(),
  person: z.string().max(200).nullable(),
  /**
   * Reader v5+ with images (S-local-53): the address of the image the words come from, as listed under IMAGES ON THIS
   * PAGE; null (or absent, older versions) = the page itself.
   */
  source: z.string().max(2048).nullable().optional(),
});

export const readerAgencySchema = z.object({
  name: str(200),
  nameWords: str(200),
  /** The agency's name in English (what a reader abroad would call it), null when the name is already English. */
  nameEnglish: str(200).nullable(),
  /** The agency's own website domain when the page states or links it (e.g. "politiet.no"), else null. */
  website: str(200).nullable(),
  country: z.string().regex(/^[A-Z]{2}$/).nullable(),
  people: z.array(z.object({ name: str(200), title: str(200).nullable() })).max(30),
  answers: z.array(readerAnswerSchema).max(100),
  notStated: z.array(z.object({ question: z.enum(ANSWER_QUESTIONS), field: str(40), reason: str(300) })).max(30),
});

export const readerOutputSchema = z.object({ agencies: z.array(readerAgencySchema).max(20) });
export type ReaderOutput = z.infer<typeof readerOutputSchema>;
export type ReaderAgency = z.infer<typeof readerAgencySchema>;

/** An answer that cites a source that is neither the page nor a listed image: its row is refused as page_missing. */
export const UNKNOWN_SOURCE_URL = "https://unknown-source.invalid/";

/**
 * The reader's agency → an AnswerSet on the page it read. Every row is on the page, except (reader v5+) a row whose
 * `source` is one of the page's image items: it is checked against that image's saved text.
 */
export function readerAgencyToAnswerSet(agency: ReaderAgency, pageUrl: string, fallbackCountry: string, imageUrls: readonly string[] = []): AnswerSet {
  const sourceOf = (src: string | null | undefined) => (!src || src === pageUrl ? pageUrl : imageUrls.includes(src) ? src : UNKNOWN_SOURCE_URL);
  const people = agency.people.filter((p) => p.name.trim()).map((p) => ({ name: p.name.trim(), sourceUrl: pageUrl, title: p.title?.trim() || undefined }));
  return answerSetSchema.parse({
    account: {
      name: agency.name.trim(),
      country: agency.country ?? fallbackCountry,
      nameWords: agency.nameWords.trim() || agency.name.trim(),
      sourceUrl: pageUrl,
      nameEnglish: agency.nameEnglish?.trim() || undefined,
      website: agency.website?.trim().toLowerCase().replace(/^https?:\/\//, "").replace(/\/.*$/, "") || undefined,
    },
    pages: [],
    people,
    answers: agency.answers.map((a) => ({
      question: a.question,
      field: a.field,
      value: a.value,
      words: a.words,
      wordsEnglish: a.wordsEnglish ?? undefined,
      sourceUrl: sourceOf(a.source),
      group: a.group ?? undefined,
      person: a.person ?? undefined,
    })),
    notStated: agency.notStated,
  });
}

export const verifierOutputSchema = z.object({
  verdicts: z
    .array(
      z.object({
        id: z.string().max(80),
        verdict: z.enum(["ok", "wrong", "not_supported"]),
        note: str(200),
      }),
    )
    .max(200),
  missed: z
    .array(
      z.object({
        agency: str(200),
        question: z.enum(ANSWER_QUESTIONS),
        field: z.enum(allFields),
        value: z.union([z.string().max(500), z.number()]),
        words: str(300),
        wordsEnglish: z.string().max(600).nullable(),
        person: z.string().max(200).nullable(),
      }),
    )
    .max(50),
});
export type VerifierOutput = z.infer<typeof verifierOutputSchema>;

// ---------------------------------------------------------------------------
// Strict JSON Schemas for the model (every property required, no extras)
// ---------------------------------------------------------------------------

const S = {
  str: (maxLength: number) => ({ type: "string", maxLength }),
  enum: (values: readonly string[]) => ({ type: "string", enum: [...values] }),
  nullable: (schema: Record<string, unknown>) => ({ anyOf: [schema, { type: "null" }] }),
  obj: (properties: Record<string, unknown>) => ({ type: "object", properties, required: Object.keys(properties), additionalProperties: false }),
  arr: (items: Record<string, unknown>) => ({ type: "array", items }),
};

const valueSchema = { anyOf: [{ type: "string", maxLength: 500 }, { type: "number" }] };

export const READER_JSON_SCHEMA: Record<string, unknown> = S.obj({
  agencies: S.arr(
    S.obj({
      name: S.str(200),
      nameWords: S.str(200),
      nameEnglish: S.nullable(S.str(200)),
      website: S.nullable(S.str(200)),
      country: S.nullable({ type: "string", pattern: "^[A-Z]{2}$" }),
      people: S.arr(S.obj({ name: S.str(200), title: S.nullable(S.str(200)) })),
      answers: S.arr(
        S.obj({
          question: S.enum(ANSWER_QUESTIONS),
          field: S.enum(allFields),
          value: valueSchema,
          words: S.str(300),
          wordsEnglish: S.nullable(S.str(600)),
          group: S.nullable(S.str(60)),
          person: S.nullable(S.str(200)),
        }),
      ),
      notStated: S.arr(S.obj({ question: S.enum(ANSWER_QUESTIONS), field: S.str(40), reason: S.str(300) })),
    }),
  ),
});

/** Reader v5+ (S-local-53): the same schema with `source` on every answer (null = the page, else an image address). */
export const READER_JSON_SCHEMA_WITH_IMAGES: Record<string, unknown> = S.obj({
  agencies: S.arr(
    S.obj({
      name: S.str(200),
      nameWords: S.str(200),
      nameEnglish: S.nullable(S.str(200)),
      website: S.nullable(S.str(200)),
      country: S.nullable({ type: "string", pattern: "^[A-Z]{2}$" }),
      people: S.arr(S.obj({ name: S.str(200), title: S.nullable(S.str(200)) })),
      answers: S.arr(
        S.obj({
          question: S.enum(ANSWER_QUESTIONS),
          field: S.enum(allFields),
          value: valueSchema,
          words: S.str(300),
          wordsEnglish: S.nullable(S.str(600)),
          group: S.nullable(S.str(60)),
          person: S.nullable(S.str(200)),
          source: S.nullable(S.str(2048)),
        }),
      ),
      notStated: S.arr(S.obj({ question: S.enum(ANSWER_QUESTIONS), field: S.str(40), reason: S.str(300) })),
    }),
  ),
});

/** The first reader prompt version that reads the IMAGES ON THIS PAGE section and answers with `source`. */
export const READER_IMAGES_FROM_VERSION = 5;

export const VERIFIER_JSON_SCHEMA: Record<string, unknown> = S.obj({
  verdicts: S.arr(S.obj({ id: S.str(80), verdict: S.enum(["ok", "wrong", "not_supported"]), note: S.str(200) })),
  missed: S.arr(
    S.obj({
      agency: S.str(200),
      question: S.enum(ANSWER_QUESTIONS),
      field: S.enum(allFields),
      value: valueSchema,
      words: S.str(300),
      wordsEnglish: S.nullable(S.str(600)),
      person: S.nullable(S.str(200)),
    }),
  ),
});

/**
 * The second reader from prompt v2 (`rules/verifier-input.ts`): each verdict also carries a reason, one of the FR-SIG-8
 * codes it can judge from one page, null for ok. The `missed` list is v1's, unchanged.
 */
export const VERIFIER_JSON_SCHEMA_V2: Record<string, unknown> = S.obj({
  verdicts: S.arr(
    S.obj({
      id: S.str(80),
      verdict: S.enum(["ok", "wrong", "not_supported"]),
      reason: S.nullable(S.enum(VERIFIER_REASONS)),
      note: S.str(200),
    }),
  ),
  missed: (VERIFIER_JSON_SCHEMA.properties as Record<string, unknown>).missed,
});

/** Documented for the prompt: the closed lists the model may use. */
export const READER_VOCAB_NOTE = `Stages: ${ANSWER_STAGES.join(", ")}. Proof types: ${ANSWER_PROOF_TYPES.join(", ")}. Champion roles: ${ANSWER_CHAMPION_ROLES.join(", ")}.`;

/** The longest page text the reader is sent; longer pages are cut with a note. */
export const READER_MAX_PAGE_CHARS = 60_000;

/**
 * The reader's user message: the page and nothing else (owner, 4 Nov 2026). No list of accounts: names are matched
 * afterwards by code (`add_mention`), then the match step for names that did not link (S-local-29). Shared by the
 * reader and the eval, so the test scores exactly what production sends.
 */
export function readerUserMessage(page: { url: string; title: string | null; text: string }, images: readonly { url: string; text: string }[] = []): string {
  const text = page.text.length > READER_MAX_PAGE_CHARS ? `${page.text.slice(0, READER_MAX_PAGE_CHARS)}\n\n[page cut after ${READER_MAX_PAGE_CHARS} characters]` : page.text;
  const lines = [`PAGE URL: ${page.url}`, `PAGE TITLE: ${page.title ?? ""}`, READER_VOCAB_NOTE, "", "PAGE TEXT:", text];
  // Reader v5+ (S-local-53): each kept image's saved description, with its own address. Absent when there are none,
  // so a page without images gets exactly the message it got before.
  if (images.length) {
    lines.push("", "IMAGES ON THIS PAGE (each is its own saved source: for words copied from one, set `source` to its ADDRESS):");
    images.forEach((img, i) => lines.push("", `IMAGE ${i + 1} ADDRESS: ${img.url}`, img.text));
  }
  return lines.join("\n");
}
