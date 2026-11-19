/**
 * Pure form model for the quote → claim panel (no React, unit-tested):
 * which claim types are offered, the typed `value` fields per type (the
 * schemas in rules/claim-types.ts have the last word), turning text inputs
 * into a `value` object, and mapping validation problems onto fields.
 */
import { CHAMPION_ROLES, PROOF_TYPES } from "@/modules/champions";
import { NO_DATE_WORDS, allowedPrecisions, dateAtPrecision, parseStatedDate } from "@/modules/extraction";
import { STAGE_WORDS, STANCE_WORDS } from "@/shared/ui/words";
import { CLAIM_TYPE_SPECS, type ClaimDraftProblem } from "../../rules/claim-types";
import { factSentence, plainDate } from "../../rules/fact-words";
import { CLAIM_TYPES, type ClaimType, type DatePrecision, type DfrStage, type Stance } from "../../rules/vocab";

/** Claim types a person can create by hand in this phase. */
export const P5_CLAIM_TYPES: readonly ClaimType[] = CLAIM_TYPES.filter((t) => CLAIM_TYPE_SPECS[t].availableFrom === "P5");

/** Step 1 of the fact form: what kind of fact is it, in plain words. */
export type FactKind = { type: ClaimType; label: string; hint: string };

export const MAIN_FACT_KINDS: readonly FactKind[] = [
  { type: "dock_deployment", label: "They have docks", hint: "Drone docks the agency runs: who makes them, how many, where." },
  { type: "stage", label: "Where they are with drones", hint: "Thinking about it, testing, buying, using, expanding or stopped." },
  { type: "person_role", label: "A person's role", hint: "Someone's job in the agency's drone work." },
];

/** Under "Other". */
export const OTHER_FACT_KINDS: readonly FactKind[] = [
  { type: "tender", label: "A tender", hint: "A request for offers the agency published." },
  { type: "grant", label: "Funding", hint: "Money applied for or given for drones." },
  { type: "initiative", label: "An initiative", hint: "A government or agency plan that includes drones." },
  { type: "waiver", label: "A waiver", hint: "A regulator's Certificate of Waiver (FAA Part 107): what they are cleared to fly, until when." },
];

/** Under "Other": facts about one person, for their Champion profile. Events and communities are added on the person page. */
export const PERSON_FACT_KINDS: readonly FactKind[] = [
  { type: "kundali.statement", label: "Something they said in public", hint: "A quote, interview or talk where they speak about drones." },
  { type: "kundali.past_work", label: "Their past drone work", hint: "Drone projects they led or worked on before." },
  { type: "kundali.team", label: "Their team", hint: "Who they lead or work with on drones." },
  { type: "kundali.network_path", label: "Warm introductions", hint: "A link to someone we know: a colleague, partner or customer." },
];

export const FACT_KIND_LABEL: Partial<Record<ClaimType, string>> = Object.fromEntries(
  [...MAIN_FACT_KINDS, ...OTHER_FACT_KINDS, ...PERSON_FACT_KINDS].map((k) => [k.type, k.label]),
);

export type ValueField = {
  key: string;
  label: string;
  kind: "text" | "number" | "date" | "select";
  required?: boolean;
  placeholder?: string;
  help?: string;
  defaultValue?: string;
  options?: readonly { value: string; title: string }[];
};

const humanize = (s: string) => {
  const t = s.replace(/_/g, " ");
  return t.charAt(0).toUpperCase() + t.slice(1);
};

export const PROOF_TYPE_LABELS: Record<(typeof PROOF_TYPES)[number], string> = {
  quoted: "They are quoted",
  named_in_case_study: "Named in a case study",
  speaking: "Speaking at an event",
  filmed: "Filmed",
  posting: "Posting about it",
  signing: "Signing a document",
};

const summary: ValueField = { key: "summary", label: "In your words (optional)", kind: "text", help: "One line. The highlighted text is the proof." };

/** Typed value fields per claim type (mirrors CLAIM_VALUE_SCHEMAS). */
export const VALUE_FIELDS: Partial<Record<ClaimType, readonly ValueField[]>> = {
  // S-local-45: Dock stage counts only facts about the dock; left empty, code reads it from the quote's words.
  stage: [
    summary,
    {
      key: "scope",
      label: "What is it about? (optional)",
      kind: "select",
      options: [
        { value: "dock", title: "The dock or DFR programme" },
        { value: "drones", title: "Drones in general" },
      ],
      help: "Left empty, it is read from the quote: dock, drone-in-a-box or DFR words mean the dock.",
    },
  ],
  tender: [
    { key: "title", label: "Name of the tender", kind: "text", required: true },
    { key: "reference", label: "Reference number (optional)", kind: "text", placeholder: "RFP-2026-014" },
    { key: "deadline", label: "Deadline (optional)", kind: "date", placeholder: "2026-06-30" },
    { key: "portal", label: "Where it was published (optional)", kind: "text", placeholder: "e.g. TED, base.gov.pt" },
    { key: "estimatedValue", label: "Estimated value (optional)", kind: "text", placeholder: "EUR 450,000" },
  ],
  grant: [
    { key: "programme", label: "Who gives the money?", kind: "text", required: true, placeholder: "e.g. EU ISF, national programme" },
    { key: "amount", label: "How much? (optional)", kind: "text", placeholder: "EUR 120,000" },
  ],
  initiative: [{ key: "title", label: "Name of the initiative", kind: "text", required: true }],
  waiver: [
    { key: "authority", label: "Authority", kind: "text", required: true, defaultValue: "FAA" },
    { key: "reference", label: "Waiver number", kind: "text", required: true, placeholder: "107W-2026-02535" },
    { key: "issued", label: "Issued (optional)", kind: "date", placeholder: "2026-11-30" },
    { key: "expires", label: "Expiration date (optional)", kind: "date", placeholder: "2030-08-31" },
  ],
  dock_deployment: [
    { key: "vendor", label: "Who makes the dock?", kind: "text", required: true, defaultValue: "DJI" },
    { key: "model", label: "Which model? (optional)", kind: "text", placeholder: "Dock 2" },
    { key: "count", label: "How many? (optional)", kind: "number", placeholder: "3" },
    { key: "site", label: "Where? (optional)", kind: "text", placeholder: "Station or city" },
  ],
  person_role: [
    { key: "roleTitle", label: "Their role, as the page writes it", kind: "text", required: true, help: "Copy it from the page, in its language." },
    {
      key: "proofType",
      label: "How does the page show it?",
      kind: "select",
      required: true,
      options: PROOF_TYPES.map((p) => ({ value: p, title: PROOF_TYPE_LABELS[p] })),
    },
    {
      key: "championRole",
      label: "Their part in the drone work (optional)",
      kind: "select",
      options: CHAMPION_ROLES.map((r) => ({ value: r, title: humanize(r) })),
    },
  ],
};

export const valueFieldsFor = (type: ClaimType): readonly ValueField[] => VALUE_FIELDS[type] ?? [summary];

/** Initial text values for a claim type's fields (e.g. vendor "DJI"). */
export function defaultValueInputs(type: ClaimType): Record<string, string> {
  const out: Record<string, string> = {};
  for (const f of valueFieldsFor(type)) out[f.key] = f.defaultValue ?? "";
  return out;
}

/**
 * Text inputs → the `value` object for a claim type. Empty inputs are left
 * out; numbers are parsed (a bad number is a problem on that field).
 */
export function buildValue(type: ClaimType, inputs: Record<string, string>): { value: Record<string, unknown>; problems: ClaimDraftProblem[] } {
  const value: Record<string, unknown> = {};
  const problems: ClaimDraftProblem[] = [];
  for (const f of valueFieldsFor(type)) {
    const raw = (inputs[f.key] ?? "").trim();
    if (raw === "") continue;
    if (f.kind === "number") {
      const n = Number(raw);
      if (!Number.isInteger(n) || n <= 0) {
        problems.push({ field: `value.${f.key}`, message: "Use a whole number, e.g. 3." });
        continue;
      }
      value[f.key] = n;
    } else {
      value[f.key] = raw;
    }
  }
  return { value, problems };
}

/** Problems → first message per field; unknown fields are kept under their own key. */
export function problemsByField(problems: readonly ClaimDraftProblem[]): Record<string, string> {
  const out: Record<string, string> = {};
  for (const p of problems) {
    const key = p.field || "form";
    out[key] = out[key] ? `${out[key]} ${p.message}` : p.message;
  }
  return out;
}

/** The stage-word (9.3) problem, which the form shows prominently. */
export const isStageWordProblem = (p: ClaimDraftProblem) => p.field === "stage" && p.message.includes("future intent");

/** Which subject pickers a claim type needs. */
export function subjectNeeds(type: ClaimType): { account: boolean; person: boolean } {
  const s = CLAIM_TYPE_SPECS[type].subject;
  return { account: s === "account" || s === "person_and_account", person: s === "person" || s === "person_and_account" };
}

/** Stage options in plain words (the technical name stays in a tooltip). */
export const STAGE_LABELS: Record<DfrStage, string> = {
  intent: STAGE_WORDS.intent.label,
  pilot: STAGE_WORDS.pilot.label,
  procurement: STAGE_WORDS.procurement.label,
  deployed: STAGE_WORDS.deployed.label,
  expanded: STAGE_WORDS.expanded.label,
  ended: STAGE_WORDS.ended.label,
};

/** Stage options in the order people think of them (first step → last). */
export const STAGE_ORDER: readonly DfrStage[] = ["intent", "pilot", "procurement", "deployed", "expanded", "ended"];

export const STANCE_LABELS: Record<Stance, string> = {
  supports: `This page ${STANCE_WORDS.supports.label.toLowerCase()}`,
  contradicts: `This page ${STANCE_WORDS.contradicts.label.toLowerCase()}`,
};

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

export const MONTH_NAMES = [
  "January", "February", "March", "April", "May", "June",
  "July", "August", "September", "October", "November", "December",
] as const;

/** Event date at its precision: "14 May 2026", "May 2026", "2026"; null → "No date". */
export function formatEventDate(date: string | null, precision: DatePrecision | null): string {
  if (!date) return "No date";
  const m = /^(\d{4})-(\d{2})-(\d{2})/.exec(date);
  if (!m) return date;
  const [, y, mo, d] = m;
  const month = MONTHS[Number(mo) - 1] ?? mo;
  if (precision === "year") return `${y}`;
  if (precision === "month") return `${month} ${y}`;
  return `${Number(d)} ${month} ${y}`;
}

/** A fact in one plain sentence, for lists and pickers. `value` may be missing. */
export function describeClaim(c: {
  claimType: ClaimType;
  accountName: string | null;
  personName: string | null;
  stage: DfrStage | null;
  eventDate: string | null;
  datePrecision: DatePrecision | null;
  value?: Record<string, unknown>;
}): string {
  return factSentence({ ...c, value: c.value ?? {} });
}

/**
 * "When did this happen?" pickers → stored date + precision. Year only →
 * Jan 1st at year precision; year + month → the 1st at month precision; a
 * day too → that day. No year → no date. Values are not range-checked here:
 * the registry and the server have the last word.
 */
export function buildEventDate(input: { year: string; month: string; day: string }): {
  eventDate: string | null;
  datePrecision: DatePrecision | null;
} {
  const year = input.year.trim();
  if (!/^\d{4}$/.test(year)) return { eventDate: null, datePrecision: null };
  const month = Number(input.month);
  if (!Number.isInteger(month) || month < 1 || month > 12) return { eventDate: `${year}-01-01`, datePrecision: "year" };
  const mm = String(month).padStart(2, "0");
  const day = Number(input.day);
  if (!input.day.trim() || !Number.isInteger(day) || day < 1 || day > 31) return { eventDate: `${year}-${mm}-01`, datePrecision: "month" };
  return { eventDate: `${year}-${mm}-${String(day).padStart(2, "0")}`, datePrecision: "day" };
}

// ---------------------------------------------------------------------------
// "When did this happen?" (S-local-12): the page doesn't say, or the page says when
// ---------------------------------------------------------------------------

export type DateChoiceValue = {
  mode: "none" | "stated";
  /** The words on the page that say when. */
  words: string;
  /** How exact to keep it; null = as exact as the words. */
  precision: DatePrecision | null;
};

export const NO_DATE_CHOICE: DateChoiceValue = { mode: "none", words: "", precision: null };

export const DATE_CHOICE_WORDS = {
  none: { label: "The page doesn't say", hint: "We'll show when it was seen: the page's date." },
  stated: { label: "The page says when", hint: "Copy the words from the page that say when, e.g. “in June 2024”. We read the date from them." },
} as const;

export const PRECISION_LABELS: Record<DatePrecision, string> = {
  day: "The exact day",
  month: "Month and year",
  year: "Only the year",
};

export type DatePreview =
  | { ok: true; eventDate: string; precision: DatePrecision; label: string; allowed: DatePrecision[] }
  | { ok: false; message: string | null };

/**
 * What the date words give, at the chosen precision (never finer than the
 * words). Empty words → no message yet. The server reads the words again.
 */
export function previewStatedDate(words: string, precision: DatePrecision | null): DatePreview {
  if (words.trim() === "") return { ok: false, message: null };
  const parsed = parseStatedDate(words);
  if ("none" in parsed) return { ok: false, message: NO_DATE_WORDS[parsed.none] };
  const allowed = allowedPrecisions(parsed.precision);
  const chosen = precision && allowed.includes(precision) ? precision : parsed.precision;
  const eventDate = dateAtPrecision(parsed.eventDate, chosen);
  return { ok: true, eventDate, precision: chosen, label: plainDate(eventDate, chosen), allowed };
}

/** The date words inside the highlighted sentence, offered as a one-click start. */
export function dateWordsIn(quote: string): string | null {
  const parsed = parseStatedDate(quote);
  return "none" in parsed ? null : parsed.matched;
}
