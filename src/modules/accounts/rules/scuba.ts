/**
 * SCUBA agency score (owner decision 7, S-local-9; replaces the PRD 9.7 parts).
 *
 * Five parts, each High / Med-High / Med / Low = 3 / 2 / 1 / 0, total 0–15.
 * Tier 1 = 11–15, Tier 2 = 7–10, Tier 3 = 0–6 (cut-offs from rule_version
 * `tier_cutoffs`). Each part is *suggested* from accepted facts with a one-line
 * reason; a person can set any part by hand and the hand value always wins
 * (precedence ladder). Only Tier 1 or 2 agencies can be qualified as leads.
 *
 * Facts count only when Proven (confirmed, or a confirmed override); a few
 * parts also give credit for "Probably true" (likely) where stated below.
 * Contradicted and unproven facts never count.
 *
 * Rubric (public-safety DFR):
 * - Scale:     national police, ministry, or size "national" = 3; regional = 2;
 *              local = 1; a single unit or unknown = 0.
 * - Clarity:   a proven DJI dock = 3; a proven pilot / deployed / expanded stage
 *              or a proven non-DJI dock = 2; a probably-true stage or DJI dock,
 *              or a proven intent / procurement stage = 1; else 0.
 * - Urgency:   a proven tender, procurement stage or pilot whose KNOWN date (the
 *              stated event date, else the day it was first seen on a page,
 *              S-local-12) is within
 *              `urgencyHighMonths` (6) = 3; a proven tender, pilot, expanded or
 *              procurement within `urgencyMedHighMonths` (12) = 2; any of those
 *              or a proven intent within `urgencyMedMonths` (18) = 1; else 0.
 *              Future dates (e.g. a tender deadline) count as within.
 * - Budget:    a proven grant or tender = 3; a probably-true one = 2; a proven
 *              procurement stage, or a national police / ministry body = 1; else 0.
 * - Authority: a confirmed champion who is the economic buyer or an agency head /
 *              command staff = 3; a possible champion at those levels, an economic
 *              buyer, or a confirmed champion at any level = 2; any possible
 *              champion = 1; else 0. Lost champions never count.
 *
 * Totals and tiers follow the SQL `scuba_recalc`: manual wins per part, the
 * total is null until all five parts have a value.
 */
import { z } from "zod";
import { factWhen, isUnknownDockVendor, type Confidence, type DfrStage } from "@/modules/claims";
import { CONFIDENCE_WORDS } from "@/shared/ui/words";
import type { AgencyType } from "./agency-type";

export const SCUBA_PARTS = ["scale", "clarity", "urgency", "budget", "authority"] as const;
export type ScubaPart = (typeof SCUBA_PARTS)[number];
export type ScubaValue = 0 | 1 | 2 | 3;
export type ScubaPartResult = { value: ScubaValue; reason: string };
export type ScubaBreakdown = Record<ScubaPart, ScubaPartResult>;
export type ScubaTier = 1 | 2 | 3;

/** A part set by hand (stored in `account_dfr_profile.scuba_manual`). */
export type ScubaManualPart = { value: ScubaValue; reason: string; by: string | null; at: string | null };
export type ScubaManual = Partial<Record<ScubaPart, ScubaManualPart>>;

export const scubaValueSchema = z.union([z.literal(0), z.literal(1), z.literal(2), z.literal(3)]);
export const scubaPartSchema = z.enum(SCUBA_PARTS);

const storedPart = z.object({ value: scubaValueSchema, reason: z.string() }).optional().catch(undefined);
const storedManual = z
  .object({
    value: scubaValueSchema,
    reason: z.string().catch(""),
    by: z.string().nullable().catch(null),
    at: z.string().nullable().catch(null),
  })
  .optional()
  .catch(undefined);

/** Stored suggestion: tolerant read (a bad part reads as missing). */
export const scubaBreakdownSchema = z
  .object({ scale: storedPart, clarity: storedPart, urgency: storedPart, budget: storedPart, authority: storedPart })
  .catch({});

/** Stored hand-set parts: tolerant read (a bad part reads as not set). */
export const scubaManualSchema = z
  .object({ scale: storedManual, clarity: storedManual, urgency: storedManual, budget: storedManual, authority: storedManual })
  .catch({});

// ---------------------------------------------------------------------------
// Params (rule_version `score_weights` v2 and `tier_cutoffs`)
// ---------------------------------------------------------------------------

export type ScubaParams = {
  urgencyHighMonths: number;
  urgencyMedHighMonths: number;
  urgencyMedMonths: number;
  /** Dock vendors that count for Clarity 3 (owner decision 2: DJI only). */
  dockVendors: readonly string[];
};

export const DEFAULT_SCUBA_PARAMS: ScubaParams = {
  urgencyHighMonths: 6,
  urgencyMedHighMonths: 12,
  urgencyMedMonths: 18,
  dockVendors: ["DJI"],
};

export const scubaParamsSchema = z.object({
  urgencyHighMonths: z.number().int().positive().catch(DEFAULT_SCUBA_PARAMS.urgencyHighMonths),
  urgencyMedHighMonths: z.number().int().positive().catch(DEFAULT_SCUBA_PARAMS.urgencyMedHighMonths),
  urgencyMedMonths: z.number().int().positive().catch(DEFAULT_SCUBA_PARAMS.urgencyMedMonths),
});

export type TierCutoffs = { tier1Min: number; tier2Min: number };
export const DEFAULT_TIER_CUTOFFS: TierCutoffs = { tier1Min: 11, tier2Min: 7 };
export const tierCutoffsSchema = z.object({
  tier1Min: z.number().int().catch(DEFAULT_TIER_CUTOFFS.tier1Min),
  tier2Min: z.number().int().catch(DEFAULT_TIER_CUTOFFS.tier2Min),
});

// ---------------------------------------------------------------------------
// Input (accepted facts only)
// ---------------------------------------------------------------------------

/**
 * When a fact happened, true to the sources (S-local-12): `eventDate` only when
 * a page states it in words; otherwise `seenDate` (earliest supporting page's
 * publish date, else the day it was saved). The known date = stated, else seen.
 */
export type FactDates = {
  eventDate: string | null;
  datePrecision?: "day" | "month" | "year" | null;
  seenDate?: string | null;
  seenFromPublishDate?: boolean;
};
type Dated = FactDates & { confidence: Confidence };

/** The date a fact counts from: stated, else seen. */
export const knownDate = (f: FactDates): string | null => f.eventDate ?? f.seenDate ?? null;

export type ScubaInput = {
  accountName: string;
  agencyType: AgencyType | null;
  sizeBand: string | null;
  /** The current stage (most recent Proven stage fact), if any. */
  currentStage: { stage: DfrStage; eventDate: string | null } | null;
  stageFacts: Array<Dated & { stage: DfrStage }>;
  docks: Array<Dated & { vendor: string | null; model: string | null; count: number | null; site: string | null }>;
  money: Array<Dated & { kind: "tender" | "grant"; title: string | null }>;
  champions: Array<{
    name: string;
    status: "candidate" | "engaged" | "champion" | "lost";
    buyingRole: string | null;
    level: string | null;
  }>;
};

const NATIONAL_TYPES: readonly AgencyType[] = ["police_national", "ministry_of_interior", "ministry_of_defence"];
const SENIOR_LEVELS = ["agency_head", "command_staff"];
const LEVEL_TEXT: Record<string, string> = { agency_head: "agency head", command_staff: "command staff" };

const proven = (c: Confidence) => c === "confirmed";
const likely = (c: Confidence) => c === "likely";
const PROVEN = CONFIDENCE_WORDS.confirmed.label;
const PROBABLY = CONFIDENCE_WORDS.likely.label;

/** " (since May 2026)" / " (seen in an article from 9 Feb 2026)"; empty when no date at all. */
const when = (f: FactDates, kind: "stage" | "other" = "other") =>
  knownDate(f)
    ? ` (${factWhen({
        eventDate: f.eventDate,
        datePrecision: f.datePrecision ?? null,
        seenDate: f.seenDate ?? null,
        seenFromPublishDate: f.seenFromPublishDate ?? false,
        kind,
      })})`
    : "";

/** Stage as a phrase inside a sentence ("Proven: a pilot (May 2026)."). */
const STAGE_PHRASE: Record<DfrStage, string> = {
  intent: "plans for drones",
  pilot: "a drone pilot",
  procurement: "buying drones",
  deployed: "drones in use",
  expanded: "expanding drone use",
  ended: "stopped drone use",
};
const stageText = (s: DfrStage) => STAGE_PHRASE[s];

const isVendor = (vendor: string | null, vendors: readonly string[]) =>
  vendor !== null && vendors.some((v) => v.trim().toLowerCase() === vendor.trim().toLowerCase());

function dockText(d: ScubaInput["docks"][number]): string {
  if (isUnknownDockVendor(d.vendor)) {
    const noun = d.model ? `${d.model} dock` : "dock";
    const what = d.count ? `${d.count} ${noun}${d.count === 1 ? "" : "s"}` : `a ${noun}`;
    return `${what}${d.site ? ` at ${d.site}` : ""} (vendor unknown)`;
  }
  const name = [d.vendor ?? "unknown", d.model].filter(Boolean).join(" ");
  const what = d.count ? `${d.count} ${name} dock${d.count === 1 ? "" : "s"}` : `${name} docks`;
  return `${what}${d.site ? ` at ${d.site}` : ""}`;
}

/** Newest known date first; undated last. */
const byNewest = <T extends FactDates>(a: T, b: T) => (knownDate(b) ?? "").localeCompare(knownDate(a) ?? "");

/** True when the event is no older than `months` before `today` (future counts). */
export function withinMonths(eventDate: string | null, today: Date, months: number): boolean {
  if (!eventDate) return false;
  const cutoff = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth() - months, today.getUTCDate()));
  return eventDate.slice(0, 10) >= cutoff.toISOString().slice(0, 10);
}

// ---------------------------------------------------------------------------
// The five parts
// ---------------------------------------------------------------------------

function scale(input: ScubaInput): ScubaPartResult {
  if (input.agencyType && NATIONAL_TYPES.includes(input.agencyType)) {
    const kind = input.agencyType === "police_national" ? "a national police force" : "a ministry";
    return { value: 3, reason: `${input.accountName} is ${kind}.` };
  }
  switch (input.sizeBand) {
    case "national":
      return { value: 3, reason: "Size: national." };
    case "regional":
      return { value: 2, reason: "Size: regional." };
    case "local":
      return { value: 1, reason: "Size: local." };
    case "unit":
      return { value: 0, reason: "Size: a single unit." };
    default:
      return { value: 0, reason: "Size not known yet. Set the size to score this." };
  }
}

function clarity(input: ScubaInput, params: ScubaParams): ScubaPartResult {
  const live = input.docks.filter((d) => d.vendor && d.confidence !== "contradicted");
  const provenDji = live.filter((d) => proven(d.confidence) && isVendor(d.vendor, params.dockVendors));
  if (provenDji.length > 0) {
    const best = [...provenDji].sort((a, b) => (b.count ?? 0) - (a.count ?? 0) || byNewest(a, b))[0];
    if (best) return { value: 3, reason: `${PROVEN}: ${dockText(best)}${when(best)}.` };
  }
  const usingStage = input.stageFacts
    .filter((s) => proven(s.confidence) && (s.stage === "pilot" || s.stage === "deployed" || s.stage === "expanded"))
    .sort(byNewest)[0];
  if (usingStage) {
    return { value: 2, reason: `${PROVEN}: ${stageText(usingStage.stage)}${when(usingStage, "stage")}. No DJI dock proven yet.` };
  }
  const otherDock = live.filter((d) => proven(d.confidence)).sort(byNewest)[0];
  if (otherDock) {
    return { value: 2, reason: `${PROVEN}: ${dockText(otherDock)}${when(otherDock)}. No DJI dock proven yet.` };
  }
  const likelyDji = live.filter((d) => likely(d.confidence) && isVendor(d.vendor, params.dockVendors)).sort(byNewest)[0];
  if (likelyDji) return { value: 1, reason: `${PROBABLY}: ${dockText(likelyDji)}${when(likelyDji)}.` };
  const likelyStage = input.stageFacts.filter((s) => likely(s.confidence) && s.stage !== "ended").sort(byNewest)[0];
  if (likelyStage) return { value: 1, reason: `${PROBABLY}: ${stageText(likelyStage.stage)}${when(likelyStage, "stage")}.` };
  const early = input.stageFacts
    .filter((s) => proven(s.confidence) && (s.stage === "intent" || s.stage === "procurement"))
    .sort(byNewest)[0];
  if (early) return { value: 1, reason: `${PROVEN}: ${stageText(early.stage)}${when(early, "stage")}.` };
  return { value: 0, reason: "No proven drone use or plans yet." };
}

type Event = FactDates & { label: string; kind: string };

function urgency(input: ScubaInput, today: Date, params: ScubaParams): ScubaPartResult {
  const events: Event[] = [
    ...input.money
      .filter((m) => m.kind === "tender" && proven(m.confidence))
      .map((m) => ({ ...m, kind: "tender", label: `a tender${m.title ? ` (${m.title})` : ""}` })),
    ...input.stageFacts
      .filter((s) => proven(s.confidence))
      .map((s) => ({ ...s, kind: s.stage, label: stageText(s.stage) })),
  ].sort(byNewest);

  const find = (kinds: string[], months: number) =>
    events.find((e) => kinds.includes(e.kind) && withinMonths(knownDate(e), today, months));
  const say = (e: Event, months: number) =>
    `${PROVEN}: ${e.label}${when(e, e.kind === "tender" ? "other" : "stage")}, within ${months} months.`;

  const high = find(["tender", "procurement", "pilot"], params.urgencyHighMonths);
  if (high) return { value: 3, reason: say(high, params.urgencyHighMonths) };
  const medHigh = find(["tender", "procurement", "pilot", "expanded"], params.urgencyMedHighMonths);
  if (medHigh) return { value: 2, reason: say(medHigh, params.urgencyMedHighMonths) };
  const med = find(["tender", "procurement", "pilot", "expanded", "intent"], params.urgencyMedMonths);
  if (med) return { value: 1, reason: say(med, params.urgencyMedMonths) };
  return { value: 0, reason: `No proven tender, pilot or buying step in the last ${params.urgencyMedMonths} months.` };
}

function budget(input: ScubaInput): ScubaPartResult {
  const money = input.money.filter((m) => m.confidence !== "contradicted").sort(byNewest);
  const say = (m: ScubaInput["money"][number]) =>
    `${m.kind === "grant" ? "a grant" : "a tender"}${m.title ? ` (${m.title})` : ""}${when(m)}`;
  const p = money.find((m) => proven(m.confidence));
  if (p) return { value: 3, reason: `${PROVEN}: ${say(p)}.` };
  const l = money.find((m) => likely(m.confidence));
  if (l) return { value: 2, reason: `${PROBABLY}: ${say(l)}.` };
  const buying = input.stageFacts.filter((s) => proven(s.confidence) && s.stage === "procurement").sort(byNewest)[0];
  if (buying) return { value: 1, reason: `${PROVEN}: ${stageText(buying.stage)}${when(buying, "stage")}. No grant or tender proven yet.` };
  if (input.agencyType && NATIONAL_TYPES.includes(input.agencyType)) {
    return { value: 1, reason: "A national body with its own budget. No grant or tender proven yet." };
  }
  return { value: 0, reason: "No grant, tender or buying step proven yet." };
}

function authority(input: ScubaInput): ScubaPartResult {
  const live = input.champions.filter((c) => c.status !== "lost");
  const decides = (c: ScubaInput["champions"][number]) =>
    c.buyingRole === "economic_buyer" || (c.level !== null && SENIOR_LEVELS.includes(c.level));
  const why = (c: ScubaInput["champions"][number]) =>
    c.buyingRole === "economic_buyer" ? "signs the budget" : `is ${LEVEL_TEXT[c.level ?? ""] ?? "senior"}`;

  const top = live.find((c) => c.status === "champion" && decides(c));
  if (top) return { value: 3, reason: `${top.name} is a champion and ${why(top)}.` };
  const senior = live.find((c) => c.status !== "champion" && decides(c));
  if (senior) return { value: 2, reason: `${senior.name} is a possible champion and ${why(senior)}.` };
  const champ = live.find((c) => c.status === "champion");
  if (champ) return { value: 2, reason: `${champ.name} is a champion, but does not decide the budget.` };
  const any = live[0];
  if (any) {
    const more = live.length > 1 ? ` and ${live.length - 1} more` : "";
    return { value: 1, reason: `${any.name}${more}: possible champion, not senior yet.` };
  }
  return { value: 0, reason: "No possible champion found yet." };
}

/** Suggests each SCUBA part from accepted facts, with a one-line reason. */
export function suggestScuba(
  input: ScubaInput,
  params: ScubaParams = DEFAULT_SCUBA_PARAMS,
  today: Date = new Date(),
): ScubaBreakdown {
  return {
    scale: scale(input),
    clarity: clarity(input, params),
    urgency: urgency(input, today, params),
    budget: budget(input),
    authority: authority(input),
  };
}

// ---------------------------------------------------------------------------
// Total and tier (same semantics as SQL scuba_recalc)
// ---------------------------------------------------------------------------

type PartValues = Partial<Record<ScubaPart, { value: number } | undefined>> | null | undefined;

/** Manual wins per part; null until every part has a value. */
export function scubaTotal(parts: PartValues, manual: PartValues): number | null {
  let total = 0;
  for (const part of SCUBA_PARTS) {
    const v = manual?.[part]?.value ?? parts?.[part]?.value;
    if (v === undefined) return null;
    total += v;
  }
  return total;
}

export function tierFor(total: number, cutoffs: TierCutoffs = DEFAULT_TIER_CUTOFFS): ScubaTier {
  if (total >= cutoffs.tier1Min) return 1;
  if (total >= cutoffs.tier2Min) return 2;
  return 3;
}

export type EffectiveScubaPart = {
  part: ScubaPart;
  value: ScubaValue | null;
  reason: string | null;
  suggested: ScubaPartResult | null;
  manual: ScubaManualPart | null;
};

/** Each part as shown: the hand value when set, else the suggestion. */
export function effectiveScuba(suggestion: Partial<ScubaBreakdown> | null, manual: ScubaManual | null): EffectiveScubaPart[] {
  return SCUBA_PARTS.map((part) => {
    const s = suggestion?.[part] ?? null;
    const m = manual?.[part] ?? null;
    return { part, value: m?.value ?? s?.value ?? null, reason: m ? m.reason : (s?.reason ?? null), suggested: s, manual: m };
  });
}
