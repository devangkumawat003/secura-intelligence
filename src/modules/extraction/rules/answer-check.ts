import { foldForMatch, parseStatedDate, statedDateMatches, valueInWords, type StatedDatePrecision } from "./grounding";
import { checkQuote } from "./quote-check";
import { isUnknownVendorAnswer, mentionsDock } from "./dock-words";
import {
  ANSWER_CHAMPION_ROLES,
  ANSWER_FIELDS,
  ANSWER_PROOF_TYPES,
  ANSWER_STAGES,
  type AnswerQuestion,
  type AnswerRow,
  type AnswerSet,
} from "./answer-schema";

/**
 * The grounding checks (P9a): run on every answer before it becomes a
 * proposal, whatever its origin. Pure: the caller supplies the saved text of
 * each page. A row that fails is reported with a plain reason and never
 * stored. The same rules the review screen applies on Accept.
 */
export const ANSWER_REJECT_REASONS = [
  "page_missing",
  "unknown_field",
  "words_not_on_page",
  "value_not_in_words",
  "bad_choice",
  "stage_overstated",
  "date_not_stated",
  "date_without_fact",
  "person_unknown",
  "person_not_named",
] as const;
export type AnswerRejectReason = (typeof ANSWER_REJECT_REASONS)[number];

export const ANSWER_REJECT_WORDS: Record<AnswerRejectReason, string> = {
  page_missing: "its page could not be saved or read",
  unknown_field: "not a field the review screen knows",
  words_not_on_page: "the words are not on the saved page",
  value_not_in_words: "the value is not inside the words",
  bad_choice: "not one of the allowed choices",
  stage_overstated: "future-intent words cannot carry this stage",
  date_not_stated: "the words do not state this date with a year",
  date_without_fact: "a date with no fact in its group",
  person_unknown: "names a person not listed under people",
  person_not_named: "the words do not name this person",
};

export type CheckedAnswer = AnswerRow & { start: number; end: number; quote: string };
export type RejectedAnswer = { row: AnswerRow; reason: AnswerRejectReason; detail?: string };

export type AnswerCheckResult = {
  ok: CheckedAnswer[];
  rejected: RejectedAnswer[];
  /** Pages the set refers to that had no text. */
  missingPages: string[];
};

/** Future-intent phrases that never carry "deployed" (the same list as the stage rule's spirit, kept local to stay pure and client-safe). */
export const FUTURE_WORDS =
  /\b(will|plans? to|planning to|aims? to|intends? to|is launching|are launching|proposed|scheduled to|is set to|are set to|soll(en)?|wird|werden|skal|vil|zal|zullen|va a|vai|prévoit|plans?)\b/i;

const datePrecision = (v: string): StatedDatePrecision | null => (/^\d{4}$/.test(v) ? "year" : /^\d{4}-\d{2}$/.test(v) ? "month" : /^\d{4}-\d{2}-\d{2}$/.test(v) ? "day" : null);
const dateIso = (v: string) => (v.length === 4 ? `${v}-01-01` : v.length === 7 ? `${v}-01` : v);

const nameIn = (words: string, name: string) => {
  const w = foldForMatch(words);
  const parts = name.split(/\s+/).filter(Boolean).map(foldForMatch);
  const last = parts[parts.length - 1];
  return !!last && (w.includes(foldForMatch(name)) || w.includes(last));
};

export function checkAnswerSet(set: AnswerSet, pageText: (url: string) => string | null): AnswerCheckResult {
  const ok: CheckedAnswer[] = [];
  const rejected: RejectedAnswer[] = [];
  const missing = new Set<string>();
  const people = new Set(set.people.map((p) => p.name));
  const groups = new Map<string, Set<AnswerQuestion>>();

  set.answers.forEach((row, i) => {
    const reject = (reason: AnswerRejectReason, detail?: string) => rejected.push({ row, reason, detail });
    const fields: readonly string[] = ANSWER_FIELDS[row.question];
    if (!fields.includes(row.field)) return reject("unknown_field", row.field);
    const text = pageText(row.sourceUrl);
    if (text === null) {
      missing.add(row.sourceUrl);
      return reject("page_missing", row.sourceUrl);
    }
    const hit = checkQuote({ pageText: text, quote: row.words });
    if (!hit.found) return reject("words_not_on_page");
    const v = String(row.value);

    switch (row.question) {
      case "dock":
        // Owner, 3 Nov 2026: a dock proven by the words but with no maker named → vendor "Unknown",
        // allowed only when the words themselves name a dock (drone-in-a-box, docking station…).
        if (row.field === "vendor" && isUnknownVendorAnswer(row.value)) {
          if (!mentionsDock(row.words)) return reject("bad_choice", "Unknown vendor needs words that name a dock");
          break;
        }
        if (row.field === "count") {
          if (typeof row.value !== "number" || !Number.isInteger(row.value) || row.value <= 0) return reject("bad_choice", "count must be a whole number");
          if (!valueInWords("number", row.value, row.words)) return reject("value_not_in_words");
        } else if (!valueInWords("text", v, row.words)) return reject("value_not_in_words");
        break;
      case "stage":
        if (!(ANSWER_STAGES as readonly string[]).includes(v)) return reject("bad_choice", `stage must be one of ${ANSWER_STAGES.join(", ")}`);
        if ((v === "deployed" || v === "expanded") && FUTURE_WORDS.test(row.words)) return reject("stage_overstated");
        break;
      case "money":
        if (row.field === "tender.deadline") {
          const p = datePrecision(v);
          if (!p || !statedDateMatches(row.words, dateIso(v), p)) return reject("date_not_stated");
        } else if (!valueInWords("text", v, row.words)) return reject("value_not_in_words");
        break;
      case "people":
        if (!row.person) return reject("person_unknown", "no person given");
        if (!people.has(row.person)) return reject("person_unknown", row.person);
        if (!nameIn(row.words, row.person)) return reject("person_not_named", row.person);
        if (row.field === "role" && !valueInWords("text", v, row.words)) return reject("value_not_in_words");
        if (row.field === "proofType" && !(ANSWER_PROOF_TYPES as readonly string[]).includes(v)) return reject("bad_choice", `proofType must be one of ${ANSWER_PROOF_TYPES.join(", ")}`);
        if (row.field === "championRole" && !(ANSWER_CHAMPION_ROLES as readonly string[]).includes(v)) return reject("bad_choice", `championRole must be one of ${ANSWER_CHAMPION_ROLES.join(", ")}`);
        break;
      case "date": {
        const p = datePrecision(v);
        if (!p) return reject("bad_choice", 'a date is "YYYY-MM-DD", "YYYY-MM" or "YYYY"');
        const stated = parseStatedDate(row.words);
        if ("none" in stated) return reject("date_not_stated", stated.none);
        if (!statedDateMatches(row.words, dateIso(v), p)) return reject("date_not_stated", `the words state ${stated.eventDate} (${stated.precision})`);
        break;
      }
    }
    const g = row.group ?? `row-${i + 1}`;
    const qs = groups.get(g) ?? new Set<AnswerQuestion>();
    qs.add(row.question);
    groups.set(g, qs);
    ok.push({ ...row, start: hit.start, end: hit.end, quote: text.slice(hit.start, hit.end) });
  });

  // A date needs a fact in its group.
  const orphanGroups = new Set([...groups].filter(([, qs]) => qs.has("date") && qs.size === 1).map(([g]) => g));
  if (orphanGroups.size > 0) {
    for (let i = ok.length - 1; i >= 0; i--) {
      const row = ok[i];
      if (row && row.question === "date" && orphanGroups.has(row.group ?? `row-${set.answers.indexOf(row) + 1}`)) {
        rejected.push({ row, reason: "date_without_fact" });
        ok.splice(i, 1);
      }
    }
  }
  return { ok, rejected, missingPages: [...missing] };
}

/** Every page a set refers to (the name page, people pages, answer pages). */
export function answerSetUrls(set: AnswerSet): string[] {
  return [...new Set([set.account.sourceUrl, ...set.people.map((p) => p.sourceUrl), ...set.answers.map((a) => a.sourceUrl), ...set.pages.map((p) => p.url)])];
}
