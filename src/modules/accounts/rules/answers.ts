/**
 * Agency review screen (owner decision 10, S-local-13b): pure rules over
 * `research_answer` rows. One row = one proposed field with the words on a
 * saved page that state it. Rows with the same `group_key` make one proposed
 * fact (e.g. vendor + model + count + site). Accepting a group creates the fact
 * through the same write path as a person; nothing here writes.
 *
 * Field names (the contract with imports, the seed and AI; aliases accepted):
 * - dock:   vendor · model · count · site
 * - stage:  stage (one of the DFR stages)
 * - money:  tender.title · tender.reference · tender.deadline · tender.portal ·
 *           tender.estimatedValue · grant.programme · grant.amount
 *           ("tender" alone = tender.title, "grant" alone = grant.programme)
 * - people: role · proofType · championRole (the row carries `person_id`)
 * - date:   date — value "2026-06-18" | "2026-06" | "2026", or
 *           { date, precision }; it attaches to its group's fact.
 * `value` is the scalar itself, or an object holding it under the field name
 * or under "value".
 */
import { z } from "zod";
import {
  CLAIM_VALUE_SCHEMAS,
  DFR_STAGES,
  DOCK_VENDOR_UNKNOWN,
  isUnknownDockVendor,
  stageCapForWords,
  type VendorMention,
  type Confidence,
  type DfrStage,
  type SourceTier,
} from "@/modules/claims";
import type { FitIntentInput, ScoreConfidence } from "./fit-intent";
import { findDisagreements, type DisagreementFact } from "./disagreements";

export const REVIEW_QUESTIONS = ["dock", "stage", "money", "people", "date"] as const;
export type ReviewQuestion = (typeof REVIEW_QUESTIONS)[number];
export type FactQuestion = Exclude<ReviewQuestion, "date">;

export const VERIFIER_VERDICTS = ["ok", "wrong", "not_supported", "missed"] as const;
export type VerifierVerdict = (typeof VERIFIER_VERDICTS)[number];

/** The second reader's reasons (S-local-59, the FR-SIG-8 codes it can judge from one page), same list as the database CHECK. */
export const VERIFIER_REASON_CODES = ["wrong_entity", "not_in_text", "overstated", "irrelevant"] as const;
export type VerifierReasonCode = (typeof VERIFIER_REASON_CODES)[number];

export const ANSWER_ORIGINS = ["manual", "import", "ai"] as const;
export type AnswerOrigin = (typeof ANSWER_ORIGINS)[number];

/** Closed rejection reasons (FR-SIG-8), same list as the database CHECK. */
export const REJECT_REASONS = ["wrong_entity", "not_in_text", "overstated", "outdated", "irrelevant", "duplicate"] as const;
export type RejectReason = (typeof REJECT_REASONS)[number];

export type AnswerPage = {
  title: string | null;
  url: string;
  tier: SourceTier;
  /** Publish date, else the day it was saved (ISO day). */
  seenDate: string | null;
  seenFromPublishDate: boolean;
  /** Page language tag (e.g. "nl-BE"), when known. */
  language?: string | null;
};

export type ReviewAnswer = {
  id: string;
  question: ReviewQuestion;
  field: string;
  value: unknown;
  words: string;
  /** The reader's English rendering of `words` (non-English pages); a reading aid, never the proof. */
  wordsEnglish?: string | null;
  sourceItemId: string;
  personId: string | null;
  groupKey: string | null;
  origin: AnswerOrigin;
  verdict: VerifierVerdict | null;
  verifierNote: string | null;
  /** The second reader's reason for Wrong / Not supported (S-local-59); null for ok, v1 verdicts and older rows. */
  verifierReason?: VerifierReasonCode | null;
  createdAt: string;
  page: AnswerPage | null;
};

export type FieldValue = string | number;

// ---------------------------------------------------------------------------
// Fields and values
// ---------------------------------------------------------------------------

const camel = (s: string) => s.replace(/[_-]([a-z])/g, (_m, c: string) => c.toUpperCase());

const DOCK_FIELDS: Record<string, string> = { vendor: "vendor", maker: "vendor", model: "model", count: "count", number: "count", site: "site", location: "site" };
const MONEY_FIELDS: Record<string, string> = {
  tender: "tender.title",
  title: "tender.title",
  reference: "tender.reference",
  deadline: "tender.deadline",
  portal: "tender.portal",
  estimatedValue: "tender.estimatedValue",
  grant: "grant.programme",
  programme: "grant.programme",
  program: "grant.programme",
  amount: "grant.amount",
};
const PEOPLE_FIELDS: Record<string, string> = { role: "role", roleTitle: "role", title: "role", proofType: "proofType", championRole: "championRole" };

/** The field name the screen and the fact use ("dock_vendor" → "vendor", "tender_title" → "tender.title"). */
export function canonicalField(question: ReviewQuestion, field: string): string {
  const raw = field.trim().replace(new RegExp(`^${question}[._]`), "");
  switch (question) {
    case "dock":
      return DOCK_FIELDS[camel(raw)] ?? camel(raw);
    case "stage":
      return "stage";
    case "date":
      return "date";
    case "people":
      return PEOPLE_FIELDS[camel(raw)] ?? camel(raw);
    case "money": {
      const m = /^(tender|grant)[._](.+)$/.exec(raw);
      if (m?.[1] && m[2]) return `${m[1]}.${camel(m[2])}`;
      return MONEY_FIELDS[camel(raw)] ?? camel(raw);
    }
  }
}

const isRecord = (v: unknown): v is Record<string, unknown> => typeof v === "object" && v !== null && !Array.isArray(v);

/** The answer's value as one scalar (null when it has none). */
export function answerScalar(a: Pick<ReviewAnswer, "field" | "value">): FieldValue | null {
  let v: unknown = a.value;
  if (isRecord(v)) {
    const rec = v;
    const keys = [a.field, a.field.split(/[._]/).pop() ?? a.field, "value"];
    const hit = keys.find((k) => k in rec);
    v = hit === undefined ? null : rec[hit];
  }
  if (typeof v === "number" && Number.isFinite(v)) return v;
  if (typeof v === "string" && v.trim()) return v.trim();
  return null;
}

export type AnswerDate = { eventDate: string; datePrecision: "day" | "month" | "year" };

/** Reads a date answer: "2026-06-18" / "2026-06" / "2026", or { date, precision }. */
export function readAnswerDate(value: unknown): AnswerDate | null {
  let text: unknown = value;
  let precision: unknown = null;
  if (isRecord(value)) {
    text = value.date ?? value.eventDate ?? value.event_date ?? value.value ?? null;
    precision = value.precision ?? value.datePrecision ?? value.date_precision ?? null;
  }
  if (typeof text !== "string") return null;
  const m = /^(\d{4})(?:-(\d{2}))?(?:-(\d{2}))?$/.exec(text.trim());
  if (!m?.[1]) return null;
  const [, y, mo, d] = m;
  const guessed = d ? "day" : mo ? "month" : "year";
  const p = precision === "day" || precision === "month" || precision === "year" ? precision : guessed;
  const iso = `${y}-${mo ?? "01"}-${d ?? "01"}`;
  if (Number.isNaN(Date.parse(`${iso}T00:00:00Z`))) return null;
  // A precision finer than what is written is not stated.
  const order = { year: 0, month: 1, day: 2 } as const;
  return { eventDate: iso, datePrecision: order[p] > order[guessed] ? guessed : p };
}

/** The field value as the screen shows it. */
export function showValue(question: ReviewQuestion, a: Pick<ReviewAnswer, "field" | "value">): string {
  if (question === "date") {
    const d = readAnswerDate(a.value);
    return d ? d.eventDate.slice(0, d.datePrecision === "year" ? 4 : d.datePrecision === "month" ? 7 : 10) : "a date";
  }
  const v = answerScalar(a);
  return v === null ? "—" : String(v);
}

/** A stage value as written by an import or AI ("Deployed", "pilot") → the stage, else null. */
export function normalizeStage(v: string | undefined | null): DfrStage | null {
  const s = (v ?? "").trim().toLowerCase();
  return (DFR_STAGES as readonly string[]).includes(s) ? (s as DfrStage) : null;
}

// ---------------------------------------------------------------------------
// Groups
// ---------------------------------------------------------------------------

export type AnswerGroup = {
  key: string;
  question: ReviewQuestion;
  /** money only: which kind of fact. */
  moneyKind: "tender" | "grant" | null;
  /** The fact's rows (not the date). */
  answers: ReviewAnswer[];
  /** The date row that goes with this fact, when there is one. */
  date: ReviewAnswer | null;
  /** The page the fact's proof comes from (most rows). */
  sourceItemId: string;
  page: AnswerPage | null;
  personId: string | null;
  origin: AnswerOrigin;
  /** Worst verdict of the second reader across the rows; null when any row is not checked (and none is Wrong / Not supported). */
  verdict: VerifierVerdict | null;
  /** Canonical field → value (first row wins). */
  fields: Record<string, FieldValue>;
};

const VERDICT_RANK: Record<VerifierVerdict, number> = { wrong: 4, not_supported: 3, missed: 2, ok: 1 };
/** A row with no verdict: between Not supported (3) and Found by verification (2). */
const UNCHECKED_RANK = 2.5;
const QUESTION_ORDER: FactQuestion[] = ["dock", "stage", "money", "people"];

/**
 * The worst second-reader verdict over rows (or groups): Wrong > Not supported > not checked > Found by verification >
 * Agrees. A row with no verdict makes the whole null ("not checked") unless another row is Wrong or Not supported, so
 * one checked row never stands for an unchecked one (remediation plan Phase 7, 19 Nov 2026: before, rows with no
 * verdict were skipped and "ok + unchecked" read as ok, which Auto-accept took as checked). Empty → null.
 */
export function worstVerdictOf(verdicts: readonly (VerifierVerdict | null)[]): VerifierVerdict | null {
  const rank = (v: VerifierVerdict | null) => (v === null ? UNCHECKED_RANK : VERDICT_RANK[v]);
  let worst: VerifierVerdict | null = null;
  let seen = false;
  for (const v of verdicts) {
    if (!seen || rank(v) > rank(worst)) worst = v;
    seen = true;
  }
  return worst;
}
function worstVerdict(rows: ReviewAnswer[]): VerifierVerdict | null {
  return worstVerdictOf(rows.map((r) => r.verdict));
}

function mostCommon<T>(items: T[]): T | undefined {
  const counts = new Map<T, number>();
  for (const i of items) counts.set(i, (counts.get(i) ?? 0) + 1);
  return [...counts.entries()].sort((a, b) => b[1] - a[1])[0]?.[0];
}

const ORIGIN_RANK: Record<AnswerOrigin, number> = { ai: 3, import: 2, manual: 1 };

function makeGroup(key: string, question: ReviewQuestion, rows: ReviewAnswer[], date: ReviewAnswer | null): AnswerGroup {
  const all = date ? [...rows, date] : rows;
  const base = rows.length > 0 ? rows : all;
  const sourceItemId = mostCommon(base.map((r) => r.sourceItemId)) ?? base[0]?.sourceItemId ?? "";
  const fields: Record<string, FieldValue> = {};
  let moneyKind: AnswerGroup["moneyKind"] = null;
  for (const r of rows) {
    const f = canonicalField(r.question, r.field);
    const v = answerScalar(r);
    if (v !== null && !(f in fields)) fields[f] = v;
    if (r.question === "money") moneyKind ??= f.startsWith("grant.") ? "grant" : "tender";
  }
  return {
    key,
    question,
    moneyKind,
    answers: rows,
    date,
    sourceItemId,
    page: base.find((r) => r.sourceItemId === sourceItemId)?.page ?? null,
    personId: all.find((r) => r.personId)?.personId ?? null,
    // The strongest automated origin is shown ("From AI" over "Imported").
    origin: all.reduce<AnswerOrigin>((o, r) => (ORIGIN_RANK[r.origin] > ORIGIN_RANK[o] ? r.origin : o), "manual"),
    verdict: worstVerdict(all),
    fields,
  };
}

/**
 * Groups ONE account's open answers into proposed facts (callers load them per
 * account). Rows share a group by `group_key` + person (else by page + person +
 * question); money splits into tender and grant. A
 * date row joins the first fact of its group (dock, stage, money, people);
 * without a key it joins the only fact on its page, else it stands alone.
 */
export function groupAnswers(answers: ReviewAnswer[]): AnswerGroup[] {
  const baseOf = (a: ReviewAnswer) => a.groupKey ?? `${a.sourceItemId}|${a.personId ?? ""}|${a.question === "date" ? "date" : a.question}`;
  const factRows = new Map<string, { base: string; question: FactQuestion; rows: ReviewAnswer[] }>();
  const dates: ReviewAnswer[] = [];
  for (const a of answers) {
    if (a.question === "date") {
      dates.push(a);
      continue;
    }
    const f = canonicalField(a.question, a.field);
    const sub = a.question === "money" ? `|${f.startsWith("grant.") ? "grant" : "tender"}` : "";
    const base = baseOf(a);
    // A key shared by rows about different people never makes one fact (remediation plan Phase 3 item 1).
    const key = a.groupKey && a.personId ? `${base}|${a.question}${sub}|${a.personId}` : `${base}|${a.question}${sub}`;
    const entry = factRows.get(key) ?? { base, question: a.question, rows: [] };
    entry.rows.push(a);
    factRows.set(key, entry);
  }

  const dateFor = new Map<string, ReviewAnswer>();
  const loneDates: ReviewAnswer[] = [];
  for (const d of dates) {
    const candidates = [...factRows.entries()].filter(([, e]) =>
      d.groupKey
        ? e.base === d.groupKey
        : e.rows.some((r) => !r.groupKey && r.sourceItemId === d.sourceItemId && r.personId === d.personId),
    );
    const pick = d.groupKey
      ? candidates.sort((a, b) => QUESTION_ORDER.indexOf(a[1].question) - QUESTION_ORDER.indexOf(b[1].question))[0]
      : candidates.length === 1
        ? candidates[0]
        : undefined;
    if (pick && !dateFor.has(pick[0])) dateFor.set(pick[0], d);
    else loneDates.push(d);
  }

  const groups = [...factRows.entries()].map(([key, e]) => makeGroup(key, e.question, e.rows, dateFor.get(key) ?? null));
  for (const d of loneDates) groups.push(makeGroup(`date|${d.id}`, "date", [], d));
  // QA 11 Nov 2026: within a question, newest page first by its publish date; pages that state no
  // publish date come after, by the day they were saved; then the order the suggestions arrived.
  return groups.sort(
    (a, b) =>
      REVIEW_QUESTIONS.indexOf(a.question) - REVIEW_QUESTIONS.indexOf(b.question) ||
      Number(hasPublishDate(b)) - Number(hasPublishDate(a)) ||
      pageDate(b).localeCompare(pageDate(a)) ||
      firstCreated(a).localeCompare(firstCreated(b)),
  );
}

const hasPublishDate = (g: AnswerGroup) => g.page?.seenFromPublishDate === true;
const pageDate = (g: AnswerGroup) => g.page?.seenDate ?? "";

const firstCreated = (g: AnswerGroup) =>
  [...g.answers, ...(g.date ? [g.date] : [])].map((r) => r.createdAt).sort()[0] ?? "";

/** Every answer id in a group (the fact's rows and its date). */
export const groupAnswerIds = (g: AnswerGroup) => [...g.answers.map((a) => a.id), ...(g.date ? [g.date.id] : [])];

// ---------------------------------------------------------------------------
// From a group to a fact
// ---------------------------------------------------------------------------

export type FactClaimType = "dock_deployment" | "stage" | "tender" | "grant" | "person_role";

export type FactDraft = {
  claimType: FactClaimType;
  stage: DfrStage | null;
  value: Record<string, unknown>;
  personId: string | null;
  /** `translation`: the reader's English for the quote when it gave one for these exact words. */
  proof: { itemId: string; quote: string; translation: string | null };
  date: { eventDate: string; datePrecision: "day" | "month" | "year"; words: string; itemId: string } | null;
  origin: AnswerOrigin;
  /** Rows that become decided when the fact is created (the date only when it was used). */
  decidedIds: string[];
  /** Rows whose value was changed by the person (decided as "edited"). */
  editedIds: string[];
  /** The page's sentence naming the dock vendor when the person picked one found outside the quote (a second proof, same page). */
  vendorProof: { itemId: string; quote: string } | null;
};

export type DraftProblem = "need_person" | "date_only" | "bad_value" | "stage_words" | "not_in_words";
export type DraftResult =
  | { ok: true; draft: FactDraft; dateLeftOpen: boolean }
  | { ok: false; problem: DraftProblem; message: string };

const norm = (s: string) =>
  s
    .normalize("NFKC")
    .replace(/[‘’‚‛′]/g, "'")
    .replace(/[“”„‟″«»]/g, '"')
    .replace(/\s+/g, " ")
    .trim()
    .toLowerCase();

/** The words that prove the whole fact: one that holds all the others, else the longest. */
export function proofWords(rows: ReviewAnswer[]): string {
  const distinct = [...new Set(rows.map((r) => r.words.trim()).filter(Boolean))];
  const holdsAll = distinct.find((w) => distinct.every((o) => norm(w).includes(norm(o))));
  return holdsAll ?? [...distinct].sort((a, b) => b.length - a.length)[0] ?? "";
}

const NUMBER_WORDS: Record<number, string[]> = {
  1: ["one", "a single"],
  2: ["two", "a pair", "both"],
  3: ["three"],
  4: ["four"],
  5: ["five"],
  6: ["six"],
  7: ["seven"],
  8: ["eight"],
  9: ["nine"],
  10: ["ten"],
  11: ["eleven"],
  12: ["twelve"],
};

/**
 * Fallback "is the value inside its words" check (used when the shared
 * grounding rule has nothing to say): text appears in the words after
 * normalising; a number appears as digits or a small number word; a date's year
 * appears.
 */
export function valueAppearsInWords(field: string, value: FieldValue, words: string): boolean {
  const w = norm(words);
  if (field === "date") {
    const d = readAnswerDate(value);
    return d !== null && w.includes(d.eventDate.slice(0, 4));
  }
  if (typeof value === "number") {
    const digits = new RegExp(`(^|\\D)${value}(\\D|$)`);
    return digits.test(w.replace(/[\s.,](?=\d{3}\b)/g, "")) || (NUMBER_WORDS[value] ?? []).some((n) => w.includes(n));
  }
  return w.includes(norm(value));
}

/** Fields a person picks from a list (not read from the words). */
const CHOSEN_FIELDS = new Set(["stage", "proofType", "championRole"]);

export type ValueCheck = (field: string, value: FieldValue, words: string) => boolean;

/**
 * Builds the fact a group proposes, with the person's edits applied. Edited
 * values (other than choices like the stage) must still be in the words of the
 * row they replace; `inWords` defaults to `valueAppearsInWords`.
 */
export function draftFromGroup(
  group: AnswerGroup,
  edits: Record<string, FieldValue> = {},
  inWords: ValueCheck = valueAppearsInWords,
  pageVendors: readonly VendorMention[] = [],
): DraftResult {
  if (group.question === "date") {
    return { ok: false, problem: "date_only", message: "This date has no fact to go with yet." };
  }
  const fields: Record<string, FieldValue> = { ...group.fields };
  const editedIds: string[] = [];
  let vendorProof: FactDraft["vendorProof"] = null;
  for (const [field, value] of Object.entries(edits)) {
    if (field === "date") continue;
    const row = group.answers.find((a) => canonicalField(a.question, a.field) === field);
    const words = row?.words ?? proofWords(group.answers);
    // Dock vendor (owner, 3 Nov 2026): Unknown is chosen, like a stage; a vendor named
    // elsewhere on the same saved page is allowed, with its sentence as a second proof.
    if (group.question === "dock" && field === "vendor" && typeof value === "string") {
      let vendor: string | null = null;
      if (isUnknownDockVendor(value)) vendor = DOCK_VENDOR_UNKNOWN;
      else if (inWords(field, value, words)) vendor = value;
      else {
        const named = pageVendors.find((m) => m.vendor.toLowerCase() === value.trim().toLowerCase());
        if (named) {
          vendor = named.vendor;
          vendorProof = { itemId: group.sourceItemId, quote: named.words };
        }
      }
      if (vendor === null) return { ok: false, problem: "not_in_words", message: field };
      if (row && fields[field] !== vendor) editedIds.push(row.id);
      fields[field] = vendor;
      continue;
    }
    if (!CHOSEN_FIELDS.has(field) && !inWords(field, value, words)) {
      return { ok: false, problem: "not_in_words", message: field };
    }
    if (row && fields[field] !== value) editedIds.push(row.id);
    fields[field] = value;
  }

  const proofRows = group.answers.filter((a) => a.sourceItemId === group.sourceItemId);
  const quote = proofWords(proofRows.length > 0 ? proofRows : group.answers);

  // Owner decision 25: the reader may have taken the dock's maker from another sentence on the same page. When the
  // proof quote does not name it, that sentence becomes the second proof (the same path as a picked vendor).
  if (group.question === "dock" && !vendorProof && typeof fields.vendor === "string" && !isUnknownDockVendor(fields.vendor)) {
    const vendorRow = group.answers.find((a) => canonicalField(a.question, a.field) === "vendor" && a.sourceItemId === group.sourceItemId);
    if (vendorRow && vendorRow.words !== quote && !inWords("vendor", fields.vendor, quote)) {
      vendorProof = { itemId: group.sourceItemId, quote: vendorRow.words };
    }
  }

  // The date: only from its own words, and only on the fact's proof page.
  let date: FactDraft["date"] = null;
  let dateLeftOpen = false;
  const dateEdit = edits.date;
  if (group.date) {
    const parsed = readAnswerDate(dateEdit ?? group.date.value);
    if (dateEdit !== undefined && !inWords("date", dateEdit, group.date.words)) {
      return { ok: false, problem: "not_in_words", message: "date" };
    }
    if (parsed && group.date.sourceItemId === group.sourceItemId) {
      date = { ...parsed, words: group.date.words, itemId: group.date.sourceItemId };
      if (dateEdit !== undefined && readAnswerDate(group.date.value)?.eventDate !== parsed.eventDate) editedIds.push(group.date.id);
    } else {
      dateLeftOpen = true;
    }
  }

  const text = (k: string) => {
    const v = fields[k];
    return v === undefined ? undefined : String(v);
  };
  let claimType: FactClaimType;
  let stage: DfrStage | null = null;
  let value: Record<string, unknown>;
  switch (group.question) {
    case "dock": {
      claimType = "dock_deployment";
      const count = fields.count;
      const n = typeof count === "number" ? count : count !== undefined ? Number.parseInt(String(count), 10) : undefined;
      value = { vendor: text("vendor") ?? "", model: text("model"), count: Number.isFinite(n) ? n : undefined, site: text("site") };
      break;
    }
    case "stage": {
      claimType = "stage";
      stage = normalizeStage(text("stage"));
      if (!stage) return { ok: false, problem: "bad_value", message: "Pick the stage." };
      // Owner decision 25: words that say the future ("will deploy") make the fact Intent instead of refusing it;
      // trial / test / exercise words make a Deployed or Expanded a Pilot (remediation plan Phase 7). The same cap as
      // the AI answer check (claims `stageCapForWords`), so a person's Accept and the reader agree.
      stage = stageCapForWords(stage, quote)?.stage ?? stage;
      value = {};
      break;
    }
    case "money":
      if (group.moneyKind === "grant") {
        claimType = "grant";
        value = { programme: text("grant.programme") ?? "", amount: text("grant.amount") };
      } else {
        claimType = "tender";
        const deadline = readAnswerDate(text("tender.deadline") ?? null);
        value = {
          title: text("tender.title") ?? "",
          reference: text("tender.reference"),
          deadline: deadline?.datePrecision === "day" ? deadline.eventDate : undefined,
          portal: text("tender.portal"),
          estimatedValue: text("tender.estimatedValue"),
        };
      }
      break;
    case "people":
      if (!group.personId) return { ok: false, problem: "need_person", message: "Match the person first." };
      claimType = "person_role";
      value = { roleTitle: text("role") ?? "", proofType: text("proofType") ?? "named_in_case_study", championRole: text("championRole") };
      break;
  }

  const parsed = CLAIM_VALUE_SCHEMAS[claimType].safeParse(value);
  if (!parsed.success) {
    return { ok: false, problem: "bad_value", message: parsed.error.issues[0]?.message ?? "Something is missing." };
  }
  return {
    ok: true,
    dateLeftOpen,
    draft: {
      claimType,
      stage,
      value: z.record(z.string(), z.unknown()).parse(parsed.data),
      personId: group.personId,
      proof: { itemId: group.sourceItemId, quote, translation: group.answers.find((r) => r.words === quote && r.wordsEnglish)?.wordsEnglish ?? null },
      date,
      origin: group.origin,
      decidedIds: [...group.answers.map((a) => a.id), ...(date && group.date ? [group.date.id] : [])],
      editedIds,
      vendorProof: claimType === "dock_deployment" ? vendorProof : null,
    },
  };
}

// ---------------------------------------------------------------------------
// What a group would be as a fact (contradictions, impact preview)
// ---------------------------------------------------------------------------

/** One new fact proved by one page: the agency's own page proves it, trusted press makes it probably true. */
export function confidenceFromTier(tier: SourceTier | null): Confidence {
  return tier === "primary" ? "verified" : tier === "strong" ? "likely" : "single_weak_source";
}

export const pseudoFactId = (g: AnswerGroup) => `answer:${g.key}`;
export const isPseudoFactId = (id: string) => id.startsWith("answer:");

/** A group as a disagreement fact (proof = its page), or null when it is not a fact yet. */
export function groupAsDisagreementFact(g: AnswerGroup, accountName: string, pageDate: string | null): DisagreementFact | null {
  const r = draftFromGroup(g);
  if (!r.ok) return null;
  const d = r.draft;
  const count = typeof d.value.count === "number" ? d.value.count : null;
  const str = (v: unknown) => (typeof v === "string" ? v : null);
  return {
    id: pseudoFactId(g),
    claimType: d.claimType,
    sentence: `${accountName}: ${Object.values(g.fields).join(", ")}`,
    confidence: confidenceFromTier(g.page?.tier ?? null),
    disputed: false,
    stage: d.stage,
    eventDateIso: d.date?.eventDate ?? g.page?.seenDate ?? null,
    eventDate: null,
    dock:
      d.claimType === "dock_deployment"
        ? { vendor: str(d.value.vendor), model: str(d.value.model), count, site: str(d.value.site) }
        : null,
    proof: [
      {
        sourceId: g.sourceItemId,
        stance: "supports",
        quote: d.proof.quote,
        tier: g.page?.tier ?? "weak",
        pageTitle: g.page?.title ?? null,
        publisher: null,
        date: pageDate,
      },
    ],
  };
}

const month = (iso: string | null | undefined) => (iso ? iso.slice(0, 7) : "");

/**
 * Groups that cannot go in "Accept all agreed": they take part in a
 * disagreement (with accepted facts or other new answers), or two new stage
 * answers name different stages for the same month.
 */
export function conflictingGroupKeys(groups: AnswerGroup[], facts: DisagreementFact[], provenStageFactId: string | null): Set<string> {
  const byId = new Map<string, AnswerGroup>();
  const pseudo: DisagreementFact[] = [];
  for (const g of groups) {
    const f = groupAsDisagreementFact(g, "", null);
    if (!f) continue;
    byId.set(f.id, g);
    pseudo.push(f);
  }
  const out = new Set<string>();
  for (const d of findDisagreements({ facts: [...facts, ...pseudo], provenStageFactId })) {
    for (const s of d.sides) {
      const g = byId.get(s.factId);
      if (g) out.add(g.key);
    }
    const g = byId.get(d.factId);
    if (g) out.add(g.key);
  }
  const stages = pseudo.filter((f) => f.stage);
  for (let i = 0; i < stages.length; i++) {
    for (let j = i + 1; j < stages.length; j++) {
      const a = stages[i];
      const b = stages[j];
      if (!a || !b || a.stage === b.stage || month(a.eventDateIso) !== month(b.eventDateIso)) continue;
      for (const f of [a, b]) {
        const g = byId.get(f.id);
        if (g) out.add(g.key);
      }
    }
  }
  return out;
}

/** "Agreed" = the second reader agrees or did not check, nothing conflicts, and the fact can be built. */
export function agreedGroups(groups: AnswerGroup[], conflicts: Set<string>): AnswerGroup[] {
  return groups.filter(
    (g) => (g.verdict === null || g.verdict === "ok") && !conflicts.has(g.key) && draftFromGroup(g).ok,
  );
}

/** The Fit + Intent input as if every buildable group were accepted (impact preview). */
export function withAnswersAccepted(input: FitIntentInput, groups: AnswerGroup[]): FitIntentInput {
  const facts = [...input.facts];
  const s = (v: unknown) => (typeof v === "string" ? v : null);
  for (const g of groups) {
    const r = draftFromGroup(g);
    if (!r.ok) continue;
    const d = r.draft;
    facts.push({
      id: `answer:${g.key}`,
      claimType: d.claimType,
      stage: d.stage,
      vendor: s(d.value.vendor),
      title: s(d.value.title),
      confidence: confidenceFromTier(g.page?.tier ?? null) as ScoreConfidence,
      knownDate: d.date?.eventDate ?? g.page?.seenDate ?? null,
    });
  }
  return { ...input, facts };
}

// ---------------------------------------------------------------------------
// Gaps
// ---------------------------------------------------------------------------

export type GapFact = {
  claimType: string;
  /** Stated event date (with words), not the seen date. */
  statedDate: string | null;
  dockVendor: string | null;
  proofPageIds: string[];
};

export type Gap = { kind: "noStatedDate" | "oneSource" | "noDockMaker" | "noPerson"; mayFill: number };

/** What no accepted fact answers yet, and how many new answers might fill it. */
export function reviewGaps(facts: GapFact[], groups: AnswerGroup[]): Gap[] {
  const gaps: Gap[] = [];
  const count = (pred: (g: AnswerGroup) => boolean) => groups.filter(pred).length;

  const dated = facts.some((f) => (f.claimType === "stage" || f.claimType === "dock_deployment") && f.statedDate);
  if (!dated) gaps.push({ kind: "noStatedDate", mayFill: count((g) => g.date !== null) });

  const pages = new Set(facts.flatMap((f) => f.proofPageIds));
  if (pages.size <= 1) {
    const newPages = new Set(groups.map((g) => g.sourceItemId).filter((p) => !pages.has(p)));
    gaps.push({ kind: "oneSource", mayFill: newPages.size });
  }

  if (!facts.some((f) => f.claimType === "dock_deployment" && f.dockVendor?.trim())) {
    gaps.push({ kind: "noDockMaker", mayFill: count((g) => g.question === "dock" && Boolean(g.fields.vendor)) });
  }

  if (!facts.some((f) => f.claimType === "person_role")) {
    gaps.push({ kind: "noPerson", mayFill: count((g) => g.question === "people") });
  }
  return gaps;
}

export const answerOriginSchema = z.enum(ANSWER_ORIGINS);
export const verifierVerdictSchema = z.enum(VERIFIER_VERDICTS);
export const reviewQuestionSchema = z.enum(REVIEW_QUESTIONS);
export const rejectReasonSchema = z.enum(REJECT_REASONS);
