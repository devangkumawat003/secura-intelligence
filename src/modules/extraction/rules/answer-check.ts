import { isScrambledText } from "@/shared/scrambled-text";
import {
  BOILERPLATE_QUOTE_WORDS,
  DEFAULT_PROOF_QUOTE_PARAMS,
  DOCK_VENDOR_UNKNOWN,
  boilerplateMatch,
  dockMakerSentence,
  futureIntentPhrases,
  wordsNameMakersDock,
  type ProofQuoteParams,
  type TextSpan,
} from "@/modules/claims";
import { normaliseDockCounts, type DockCountChange } from "./dock-counts";
import { describesInstalledDrone, dockGroupKey, dockGroupsNamingADock, dockRowProblem } from "./dock-identity";
import { foldForMatch, parseStatedDate, statedDateMatches, valueInWords, type StatedDatePrecision } from "./grounding";
import { checkQuote } from "./quote-check";
import { isUnknownVendorAnswer, mentionsDock } from "./dock-words";
import {
  ANSWER_CHAMPION_ROLES,
  ANSWER_CONTACT_STATUSES,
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
  "words_unreadable",
  "boilerplate_quote",
  "value_not_in_words",
  "bad_choice",
  "stage_overstated",
  "date_not_stated",
  "date_without_fact",
  "person_unknown",
  "person_not_named",
  "not_a_dock",
] as const;
export type AnswerRejectReason = (typeof ANSWER_REJECT_REASONS)[number];

export const ANSWER_REJECT_WORDS: Record<AnswerRejectReason, string> = {
  page_missing: "its page could not be saved or read",
  unknown_field: "not a field the review screen knows",
  words_not_on_page: "the words are not on the saved page",
  words_unreadable: "the words are not readable text (scrambled page text)",
  boilerplate_quote: BOILERPLATE_QUOTE_WORDS,
  value_not_in_words: "the value is not inside the words",
  bad_choice: "not one of the allowed choices",
  stage_overstated: "future-intent words cannot carry this stage",
  date_not_stated: "the words do not state this date with a year",
  date_without_fact: "a date with no fact in its group",
  person_unknown: "names a person not listed under people",
  person_not_named: "the words do not name this person",
  not_a_dock: "about a drone or other aircraft, not a dock",
};

/** The params the check takes (`rule_version 'proof_quote'`), parsed by claims; re-exported for callers that may import only this module. */
export { parseProofQuoteParams, type ProofQuoteParams } from "@/modules/claims";

export type CheckedAnswer = AnswerRow & { start: number; end: number; quote: string };
export type RejectedAnswer = { row: AnswerRow; reason: AnswerRejectReason; detail?: string };

export type AnswerCheckResult = {
  ok: CheckedAnswer[];
  rejected: RejectedAnswer[];
  /** Pages the set refers to that had no text. */
  missingPages: string[];
  /** Dock counts the dock-count rule set before the checks (`normaliseDockCounts`). */
  dockCounts: DockCountChange[];
  /** Deployed / Expanded answers whose words say the future, kept as Intent (owner decision 25). */
  retagged: { row: AnswerRow; from: string; phrases: string[] }[];
  /**
   * Dock makers the words did not state and the page names only in sentences about something else (an advert,
   * another agency): kept as "Unknown" (owner, 11 Nov 2026; remediation plan Phase 3 item 2).
   */
  makerUnknown: { row: AnswerRow; from: string }[];
};

/**
 * Future-intent words (one list for the app: `DEFAULT_FUTURE_INTENT_PHRASES` in claims/rules/stage.ts).
 * Kept as an object with `test` for the Kundli scorer.
 */
export const FUTURE_WORDS = { test: (words: string): boolean => futureIntentPhrases(words).length > 0 };

const datePrecision = (v: string): StatedDatePrecision | null => (/^\d{4}$/.test(v) ? "year" : /^\d{4}-\d{2}$/.test(v) ? "month" : /^\d{4}-\d{2}-\d{2}$/.test(v) ? "day" : null);
const dateIso = (v: string) => (v.length === 4 ? `${v}-01-01` : v.length === 7 ? `${v}-01` : v);

const nameIn = (words: string, name: string) => {
  const w = foldForMatch(words);
  const parts = name.split(/\s+/).filter(Boolean).map(foldForMatch);
  const last = parts[parts.length - 1];
  return !!last && (w.includes(foldForMatch(name)) || w.includes(last));
};

/**
 * The dock fact's own words on the page (every dock row of its group from the same page): where a sentence naming
 * its maker must be near (`dockMakerSentence`).
 */
function dockAnchors(set: AnswerSet, given: AnswerRow, index: number, text: string): { anchors: TextSpan[]; model: string | null; site: string | null } {
  const key = dockGroupKey(given, index);
  const rows = set.answers.filter((a, j) => a.question === "dock" && a.sourceUrl === given.sourceUrl && dockGroupKey(a, j) === key);
  const anchors: TextSpan[] = [];
  for (const r of rows) {
    const hit = checkQuote({ pageText: text, quote: r.words });
    if (hit.found) anchors.push({ start: hit.start, end: hit.end });
  }
  const valueOf = (field: string) => {
    const r = rows.find((a) => a.field === field && typeof a.value === "string" && a.value.trim());
    return r ? String(r.value) : null;
  };
  return { anchors, model: valueOf("model"), site: valueOf("site") };
}

export function checkAnswerSet(
  input: AnswerSet,
  pageText: (url: string) => string | null,
  params: ProofQuoteParams = DEFAULT_PROOF_QUOTE_PARAMS,
): AnswerCheckResult {
  // The dock-count rule first (an explicit dock count wins; dock-based drones = docks); every row it writes still
  // goes through the checks below, so its value must be inside words that are on the page.
  const { set, changes: dockCounts } = normaliseDockCounts(input);
  const ok: CheckedAnswer[] = [];
  const rejected: RejectedAnswer[] = [];
  const missing = new Set<string>();
  const people = new Set(set.people.map((p) => p.name));
  const groups = new Map<string, Set<AnswerQuestion>>();
  const retagged: AnswerCheckResult["retagged"] = [];
  const makerUnknown: AnswerCheckResult["makerUnknown"] = [];
  // Owner, 18 Nov 2026: a dock fact must be about a dock. Decided per group (maker, model, count and site of one fact).
  const dockGroups = dockGroupsNamingADock(set.answers);

  set.answers.forEach((given, i) => {
    let row = given;
    const reject = (reason: AnswerRejectReason, detail?: string) => rejected.push({ row, reason, detail });
    const fields: readonly string[] = ANSWER_FIELDS[row.question];
    if (!fields.includes(row.field)) return reject("unknown_field", row.field);
    const text = pageText(row.sourceUrl);
    if (text === null) {
      missing.add(row.sourceUrl);
      return reject("page_missing", row.sourceUrl);
    }
    let hit = checkQuote({ pageText: text, quote: row.words });
    if (!hit.found) return reject("words_not_on_page");
    // A quote that is not readable language (ROT47-scrambled paywall text saved before decoding) is never kept.
    if (isScrambledText(row.words)) return reject("words_unreadable");
    // A tender form label ("Address for submission…", "A contract/lot is awarded: Yes") is on the page but proves
    // nothing (remediation plan Phase 3 item 4; the list is rule_version 'proof_quote').
    const label = boilerplateMatch(row.words, params.boilerplate);
    if (label) return reject("boilerplate_quote", label);
    const v = String(row.value);

    switch (row.question) {
      case "dock": {
        // Owner, 3 Nov 2026: a dock proven by the words but with no maker named → vendor "Unknown",
        // allowed only when the words themselves name a dock (drone-in-a-box, docking station…).
        if (row.field === "vendor" && isUnknownVendorAnswer(row.value)) {
          if (!mentionsDock(row.words)) return reject("not_a_dock", "an Unknown maker needs words that name a dock");
          break;
        }
        if (row.field === "count") {
          if (typeof row.value !== "number" || !Number.isInteger(row.value) || row.value <= 0) return reject("bad_choice", "count must be a whole number");
          if (!valueInWords("number", row.value, row.words)) return reject("value_not_in_words");
        } else if (!valueInWords("text", v, row.words)) {
          if (row.field !== "vendor") return reject("value_not_in_words");
          const near = dockAnchors(set, given, i, text);
          // The words name this maker's dock product ("the Matrice 3TD on the roof" → DJI): the maker is stated.
          if (!wordsNameMakersDock(row.words, v, near.model)) {
            // Owner decision 25 kept a maker named elsewhere on the page, with that sentence as the row's words. Only a
            // sentence about THIS dock counts (its product, near its words, or naming this agency or site), never the
            // first "DJI" anywhere (remediation plan Phase 3 item 2). None → the maker is Unknown.
            const named = dockMakerSentence(text, v, { anchors: near.anchors, model: near.model, names: [set.account.name, set.account.nameEnglish, near.site] }, params);
            const moved = named && !boilerplateMatch(named.words, params.boilerplate) ? checkQuote({ pageText: text, quote: named.words }) : null;
            if (named && moved?.found) {
              row = { ...row, words: named.words };
              hit = moved;
            } else {
              if (!mentionsDock(row.words)) return reject("value_not_in_words", "the page names this maker only in sentences about something else");
              makerUnknown.push({ row: given, from: v });
              row = { ...row, value: DOCK_VENDOR_UNKNOWN };
            }
          }
        }
        // Owner, 18 Nov 2026: the fact must be about a dock (`rules/dock-identity.ts`). Last, so a maker moved to the
        // sentence that names it (above) is judged on that sentence too.
        const problem = dockRowProblem(row, (dockGroups.get(dockGroupKey(given, i)) ?? false) || mentionsDock(row.words) || describesInstalledDrone(row.words));
        if (problem) return reject("not_a_dock", problem.detail);
        break;
      }
      case "stage":
        if (!(ANSWER_STAGES as readonly string[]).includes(v)) return reject("bad_choice", `stage must be one of ${ANSWER_STAGES.join(", ")}`);
        if (v === "deployed" || v === "expanded") {
          // Owner decision 25: "will deploy" is a plan, so the fact is kept as Intent instead of being thrown away.
          const phrases = futureIntentPhrases(row.words);
          if (phrases.length > 0) {
            retagged.push({ row: given, from: v, phrases });
            row = { ...row, value: "intent" };
          }
        }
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
        if (row.field === "contact_status" && !(ANSWER_CONTACT_STATUSES as readonly string[]).includes(v)) return reject("bad_choice", `contact_status must be one of ${ANSWER_CONTACT_STATUSES.join(", ")}`);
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
  return { ok, rejected, missingPages: [...missing], dockCounts, retagged, makerUnknown };
}

/** Every page a set refers to (the name page, people pages, answer pages). */
export function answerSetUrls(set: AnswerSet): string[] {
  return [...new Set([set.account.sourceUrl, ...set.people.map((p) => p.sourceUrl), ...set.answers.map((a) => a.sourceUrl), ...set.pages.map((p) => p.url)])];
}
