import { z } from "zod";
import { CHAMPION_ROLES, PROOF_TYPES } from "@/modules/champions";
import { stageWordingViolation } from "./stage";
import { CLIENT_SECTORS, DATE_PRECISIONS, DFR_STAGES, SERVICES, type ClaimType, type DatePrecision, type DfrStage } from "./vocab";

/**
 * Claim-type registry (FR-SIG-1, FR-SIG-12; S-7/S-12 applied as app-side
 * validation): for each claim type, its label, who it is about, whether it
 * carries a DFR stage, and the fixed fields of its `value`. Every write path
 * (manual forms now, the AI proposal writer in P10) validates a draft here
 * before calling `create_claim`; output that does not fit is rejected.
 */

const optionalText = (max: number) =>
  z
    .string()
    .trim()
    .max(max)
    .optional()
    .transform((v) => (v ? v : undefined));

const isoDay = z.string().regex(/^\d{4}-\d{2}-\d{2}$/, "Use a date like 2026-05-14.");

/** Fixed `value` fields per claim type. Unknown keys are stripped. */
export const CLAIM_VALUE_SCHEMAS = {
  // S-local-45: scope = what the stage fact is about (dock / DFR programme, or drones in general; missing = drones).
  stage: z.object({ summary: optionalText(300), scope: z.enum(["dock", "drones"]).optional() }),
  tender: z.object({
    title: z.string().trim().min(1, "Give the tender title.").max(300),
    reference: optionalText(120),
    deadline: isoDay.optional(),
    portal: optionalText(120),
    estimatedValue: optionalText(60),
  }),
  grant: z.object({
    programme: z.string().trim().min(1, "Give the grant programme.").max(200),
    amount: optionalText(60),
  }),
  initiative: z.object({ title: z.string().trim().min(1, "Give the initiative title.").max(300) }),
  // S-local-22 (P9d): a regulator's Certificate of Waiver. Dates are the certificate's own; tags derive from the sections.
  waiver: z.object({
    authority: z.string().trim().min(1, "Give the authority (e.g. FAA).").max(120),
    reference: z.string().trim().min(1, "Give the waiver number.").max(60),
    sections: z.array(z.string().trim().min(1).max(40)).max(20).default([]),
    typeTags: z.array(z.enum(["bvlos", "multi_uas", "over_people", "night", "other"])).max(5).default([]),
    issued: isoDay.optional(),
    expires: isoDay.optional(),
    equipment: optionalText(200),
    responsibleRole: optionalText(120),
  }),
  dock_deployment: z.object({
    vendor: z.string().trim().min(1, "Give the dock vendor, e.g. DJI.").max(60),
    model: optionalText(60),
    count: z.number().int().positive().max(10_000).optional(),
    site: optionalText(120),
  }),
  person_role: z.object({
    roleTitle: z.string().trim().min(1, "Give the role as written.").max(200),
    proofType: z.enum(PROOF_TYPES),
    championRole: z.enum(CHAMPION_ROLES).optional(),
  }),
  // S-local-102: a company's revenue, as an official filing or its own annual report states it (universe floor).
  company_revenue: z.object({
    amount: z.number().positive("Give the revenue as a number.").max(1e12),
    currency: z.string().trim().regex(/^[A-Z]{3}$/, "Use a currency code like EUR."),
    fiscal_year: z.number().int().min(2000).max(2100),
    scope: z.enum(["company", "group"]).default("company"),
    // S-local-104 / S-local-107 load (owner, 20 Nov 2026): where the figure comes from. A published ranking is
    // company-supplied and is shown as such; filing and annual report are the firm's own statements.
    basis: z.enum(["filing", "annual_report", "ranking"]).optional(),
  }),
  // S-local-109: a service the company offers, in its own words ("docked_drones" only with dock words, "autonomous_drones"
  // only with autonomous / automated / remote BVLOS words; a drone it only resells is not its service).
  service_offered: z.object({ service: z.enum(SERVICES) }),
  // S-local-109: a named organisation the company serves (case study, award, press release); `drone_service` when the
  // words say the company flies drones or docks for it.
  client_served: z.object({
    client_name: z.string().trim().min(1, "Give the customer's name.").max(300),
    sector: z.enum(CLIENT_SECTORS).default("other"),
    drone_service: z.boolean().default(false),
  }),
  appearance: z.object({ summary: optionalText(300) }),
  membership: z.object({ summary: optionalText(300) }),
  "kundali.statement": z.object({ summary: optionalText(500) }),
  "kundali.past_work": z.object({ summary: optionalText(500) }),
  "kundali.team": z.object({ summary: optionalText(500) }),
  "kundali.network_path": z.object({ summary: optionalText(500) }),
} satisfies Record<ClaimType, z.ZodType>;

export type ClaimValue<T extends ClaimType> = z.output<(typeof CLAIM_VALUE_SCHEMAS)[T]>;

type Subject = "account" | "person" | "person_and_account";

export type ClaimTypeSpec = {
  label: string;
  description: string;
  subject: Subject;
  hasStage: boolean;
  /** Signals are what the UI calls "signals" (glossary): stage, tender, grant, initiative. */
  isSignal: boolean;
  /** Phase from which the type can be created by hand. */
  availableFrom: "P5" | "P6" | "P9d";
};

export const CLAIM_TYPE_SPECS: Record<ClaimType, ClaimTypeSpec> = {
  stage: {
    label: "DFR stage",
    description: "How far the agency is with DFR: Intent, Pilot, Procurement, Deployed, Expanded or Ended (9.3).",
    subject: "account",
    hasStage: true,
    isSignal: true,
    availableFrom: "P5",
  },
  tender: {
    label: "Tender",
    description: "An RFI, RFP or tender the agency published.",
    subject: "account",
    hasStage: false,
    isSignal: true,
    availableFrom: "P5",
  },
  grant: {
    label: "Grant",
    description: "Funding applied for or awarded for drones or DFR.",
    subject: "account",
    hasStage: false,
    isSignal: true,
    availableFrom: "P5",
  },
  initiative: {
    label: "Initiative",
    description: "A government or agency initiative that includes drones or DFR.",
    subject: "account",
    hasStage: false,
    isSignal: true,
    availableFrom: "P5",
  },
  waiver: {
    label: "Waiver",
    description: "A regulator's Certificate of Waiver: what the agency is cleared to fly (beyond sight, at night, over people) and until when.",
    subject: "account",
    hasStage: false,
    isSignal: true,
    availableFrom: "P9d",
  },
  company_revenue: {
    label: "Revenue",
    description: "A company's revenue for one fiscal year, as its official filing or its own annual report states it.",
    subject: "account",
    hasStage: false,
    isSignal: false,
    availableFrom: "P9d",
  },
  service_offered: {
    label: "Service",
    description: "A service the company offers, in its own words (guarding, remote monitoring, drones, docked drones …).",
    subject: "account",
    hasStage: false,
    isSignal: false,
    availableFrom: "P9d",
  },
  client_served: {
    label: "Customer",
    description: "A named organisation the company serves, from a case study, an award or a press release.",
    subject: "account",
    hasStage: false,
    isSignal: false,
    availableFrom: "P9d",
  },
  dock_deployment: {
    label: "Dock deployment",
    description: "Docks the agency runs: vendor, model, count, site. A Confirmed DJI one makes a lead possible (9.12).",
    subject: "account",
    hasStage: false,
    isSignal: false,
    availableFrom: "P5",
  },
  person_role: {
    label: "Person's role (proof of involvement)",
    description: "A person's role in the agency's drone program, as the page shows it (FR-CHAMP-4).",
    subject: "person_and_account",
    hasStage: false,
    isSignal: false,
    availableFrom: "P5",
  },
  appearance: {
    label: "Event appearance",
    description: "A person spoke at or attended an event edition.",
    subject: "person",
    hasStage: false,
    isSignal: false,
    availableFrom: "P6",
  },
  membership: {
    label: "Community membership",
    description: "A person belongs to a community.",
    subject: "person",
    hasStage: false,
    isSignal: false,
    availableFrom: "P6",
  },
  "kundali.statement": {
    label: "Public statement",
    description: "Something the champion said publicly (Champion profile).",
    subject: "person",
    hasStage: false,
    isSignal: false,
    availableFrom: "P6",
  },
  "kundali.past_work": {
    label: "Past drone work",
    description: "Earlier drone work by the champion (Champion profile).",
    subject: "person",
    hasStage: false,
    isSignal: false,
    availableFrom: "P6",
  },
  "kundali.team": {
    label: "Team",
    description: "The champion's team (Champion profile).",
    subject: "person",
    hasStage: false,
    isSignal: false,
    availableFrom: "P6",
  },
  "kundali.network_path": {
    label: "Network path",
    description: "A path in to the champion: shared contact, partner, event (Champion profile).",
    subject: "person",
    hasStage: false,
    isSignal: false,
    availableFrom: "P6",
  },
};

/** A claim plus its first quote, as a form or the AI writer submits it. */
export type ClaimDraft = {
  claimType: ClaimType;
  subjectAccountId: string | null;
  subjectPersonId: string | null;
  stage: DfrStage | null;
  eventDate: string | null; // YYYY-MM-DD
  datePrecision: DatePrecision | null;
  value: unknown;
  quote: string;
};

export type ClaimDraftProblem = { field: string; message: string };

export type ValidatedClaimDraft = {
  ok: true;
  claimType: ClaimType;
  subjectAccountId: string | null;
  subjectPersonId: string | null;
  stage: DfrStage | null;
  eventDate: string | null;
  datePrecision: DatePrecision | null;
  value: Record<string, unknown>;
};

/**
 * Validate a claim draft against the registry and the stage-word rule (9.3,
 * 9.13: "will / plans to / aims to" never support Deployed). Returns every
 * problem at once so a form can show them all.
 */
export function validateClaimDraft(draft: ClaimDraft): ValidatedClaimDraft | { ok: false; problems: ClaimDraftProblem[] } {
  const problems: ClaimDraftProblem[] = [];
  const spec = CLAIM_TYPE_SPECS[draft.claimType];

  if (draft.quote.trim().length === 0) {
    problems.push({ field: "quote", message: "Every claim needs a quote from the page (evidence or nothing)." });
  }

  if ((spec.subject === "account" || spec.subject === "person_and_account") && !draft.subjectAccountId) {
    problems.push({ field: "subjectAccountId", message: "Pick the organisation this is about." });
  }
  if ((spec.subject === "person" || spec.subject === "person_and_account") && !draft.subjectPersonId) {
    problems.push({ field: "subjectPersonId", message: "Pick the person this is about." });
  }

  if (spec.hasStage) {
    if (!draft.stage || !(DFR_STAGES as readonly string[]).includes(draft.stage)) {
      problems.push({ field: "stage", message: "Pick the DFR stage the quote shows." });
    } else {
      const words = stageWordingViolation(draft.stage, draft.quote);
      if (words.length > 0) {
        problems.push({
          field: "stage",
          message: `"${words.join('", "')}" is future intent. Only a source saying the program is operating sets Deployed (rule 9.3). Pick Intent, Pilot or Procurement instead.`,
        });
      }
    }
  } else if (draft.stage) {
    problems.push({ field: "stage", message: "Only DFR stage claims carry a stage." });
  }

  if (draft.eventDate !== null) {
    if (!/^\d{4}-\d{2}-\d{2}$/.test(draft.eventDate)) {
      problems.push({ field: "eventDate", message: "Use a date like 2026-05-14." });
    }
    if (!draft.datePrecision || !(DATE_PRECISIONS as readonly string[]).includes(draft.datePrecision)) {
      problems.push({ field: "datePrecision", message: "Say whether the date is exact to the day, month or year." });
    }
  }
  // No date is fine (S-local-12): a fact has a date only with the page's words
  // that state it (set_claim_date); otherwise the app shows when it was seen.

  const parsed = CLAIM_VALUE_SCHEMAS[draft.claimType].safeParse(draft.value ?? {});
  if (!parsed.success) {
    for (const issue of parsed.error.issues) {
      problems.push({ field: `value.${issue.path.join(".")}`, message: issue.message });
    }
  }

  if (problems.length > 0 || !parsed.success) return { ok: false, problems };
  return {
    ok: true,
    claimType: draft.claimType,
    subjectAccountId: draft.subjectAccountId,
    subjectPersonId: draft.subjectPersonId,
    stage: spec.hasStage ? draft.stage : null,
    eventDate: draft.eventDate,
    datePrecision: draft.eventDate ? draft.datePrecision : null,
    value: parsed.data as Record<string, unknown>,
  };
}

/**
 * Fact types a person can add by hand from a quote: everything from P5, plus
 * the Champion profile facts (P6). Speaking and community facts are not here:
 * they are event appearances and memberships (FR-KUND-2).
 */
export const HAND_CLAIM_TYPES: readonly ClaimType[] = (Object.keys(CLAIM_TYPE_SPECS) as ClaimType[]).filter(
  (t) => CLAIM_TYPE_SPECS[t].availableFrom === "P5" || CLAIM_TYPE_SPECS[t].availableFrom === "P9d" || t.startsWith("kundali."),
);
