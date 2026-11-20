import { z } from "zod";
import { AGENCY_TYPES, type AgencyType } from "./agency-type";

/**
 * Account score: Fit + Intent (owner decision 25, 17 Nov 2026; replaces SCUBA, rule 9.7 v2). The marketing pattern
 * used by HubSpot (Fit and Engagement), 6sense and Demandbase (Fit and Intent): two scores 0–100.
 *
 * - **Fit** = who the account is, from data every account has: segment (agency type), level (national / regional /
 *   local, from the agency type unless a person set the size), country priority (rule 9.14), and whether a drone
 *   programme is proven. Size is never needed.
 * - **Intent** = how close it is to buying: buying signals (DJI dock, dock tender, pilot or procurement, grant,
 *   waiver, a Champion or Decision maker found), each weighted by its evidence and how recent it is. Per kind of
 *   signal only the strongest counts, so five articles about one pilot do not add up.
 * - **Tier** (`tierOf`): 1 = Fit and Intent both at or above the cut-off; 2 = Intent at the cut-off, or Fit at the
 *   cut-off with some Intent (above `tier2IntentAboveWithFit`, 0: owner decision 19 Nov 2026, option B); 3 = neither.
 *   Rule A (17 Nov: Fit alone was enough) put 2,896 accounts with no buying signal in Tier 2.
 *   A tier set by hand (`fit_override`, S-local-79) always wins; that is the readers' coalesce, not this rule.
 *
 * Pure: the caller passes plain inputs. Every weight lives in `rule_version 'scoring'` (defaults below).
 */

export type ScoreConfidence = "verified" | "likely" | "single_weak_source" | "sources_disagree";
export type ScoreLevel = "national" | "regional" | "local" | "unit";
export type ScoreCountryPriority = "high" | "medium" | "low";

export type ScoreFact = {
  id: string;
  claimType: string;
  stage: string | null;
  /** Dock maker (dock facts). */
  vendor: string | null;
  /** Tender title (tender facts): a dock tender names a dock. */
  title: string | null;
  confidence: ScoreConfidence;
  /** The stated event date, else the day the fact was seen (ISO date). */
  knownDate: string | null;
};

export type FitIntentInput = {
  agencyType: AgencyType | null;
  /** Set by a person; overrides the level the agency type gives. */
  sizeBand: ScoreLevel | null;
  countryPriority: ScoreCountryPriority | null;
  facts: ScoreFact[];
  /** Contact statuses at this account (Champion, Decision maker, …). */
  contactStatuses: (string | null)[];
};

export type ScoreItem = { part: "fit" | "intent"; key: string; points: number; reason: string; claimId?: string };
export type FitIntentScore = { fit: number; intent: number; tier: 1 | 2 | 3; items: ScoreItem[] };

export type ScoringParams = {
  segmentPoints: Record<AgencyType, number>;
  levelPoints: Record<ScoreLevel, number>;
  countryPoints: Record<ScoreCountryPriority, number>;
  programmePoints: Record<ScoreConfidence, number>;
  signalPoints: {
    djiDock: number;
    unknownDock: number;
    otherDock: number;
    dockTender: number;
    droneTender: number;
    pilotOrProcurement: number;
    expanded: number;
    intent: number;
    deployed: number;
    grant: number;
    waiver: number;
    contact: number;
  };
  confidenceFactor: Record<ScoreConfidence, number>;
  /** Recency: months → factor, first band that fits; older than the last band = `olderFactor`. */
  recency: { withinMonths: number; factor: number }[];
  olderFactor: number;
  tierCutoff: number;
  /**
   * Tier 2 with Fit at the cut-off needs Intent above this (exclusive). 0 = option B (owner, 19 Nov 2026): a Fit
   * account with no buying signal at all is Tier 3. A negative value is rule A (Fit alone is enough).
   */
  tier2IntentAboveWithFit: number;
};

const segment = (points: number, types: AgencyType[]) => Object.fromEntries(types.map((t) => [t, points])) as Partial<Record<AgencyType, number>>;

export const DEFAULT_SCORING_PARAMS: ScoringParams = {
  segmentPoints: {
    ...segment(35, ["police_local", "police_national", "ministry_of_interior", "fire", "search_and_rescue", "ems", "border_guard", "coast_guard"]),
    ...segment(25, ["emergency_management", "port_authority", "airport_operator", "campus_public_safety"]),
    ...segment(20, ["corrections", "customs", "military_police", "ministry_of_defence"]),
    ...segment(15, ["municipality", "regional_government", "environment_agency", "forestry"]),
    // S-local-102 (owner decision 27): private security firms.
    ...segment(35, ["security_guarding", "security_monitoring", "drone_security_operator"]),
    ...segment(25, ["security_integrator", "aviation_security"]),
    ...segment(20, ["fire_and_security"]),
    ...segment(15, ["close_protection"]),
  } as Record<AgencyType, number>,
  levelPoints: { national: 20, regional: 14, local: 8, unit: 4 },
  countryPoints: { high: 20, medium: 12, low: 5 },
  programmePoints: { verified: 25, likely: 15, single_weak_source: 5, sources_disagree: 0 },
  signalPoints: {
    djiDock: 40,
    unknownDock: 20,
    otherDock: 15,
    dockTender: 25,
    droneTender: 15,
    pilotOrProcurement: 20,
    expanded: 15,
    intent: 10,
    deployed: 10,
    grant: 10,
    waiver: 10,
    contact: 5,
  },
  confidenceFactor: { verified: 1, likely: 0.6, single_weak_source: 0.3, sources_disagree: 0 },
  recency: [
    { withinMonths: 6, factor: 1 },
    { withinMonths: 12, factor: 0.6 },
    { withinMonths: 24, factor: 0.3 },
  ],
  olderFactor: 0.1,
  tierCutoff: 60,
  tier2IntentAboveWithFit: 0,
};

const points = z.number().finite();
const factor = z.number().finite().min(0).max(1);
const byKeys = <K extends string>(keys: readonly K[], value: z.ZodType<number>) => z.object(Object.fromEntries(keys.map((k) => [k, value])) as Record<K, z.ZodType<number>>);
const CONFIDENCES = ["verified", "likely", "single_weak_source", "sources_disagree"] as const;

/**
 * `rule_version 'scoring'` params, every field required: `loadRuleParams` deep-merges the row over
 * `DEFAULT_SCORING_PARAMS` first, so a row that changes one weight keeps the others, and a row with a wrong type
 * throws. (Remediation plan Phase 6: the shallow merge before made a row with half of `signalPoints` score NaN.)
 */
export const scoringParamsSchema = z.object({
  segmentPoints: byKeys(AGENCY_TYPES, points),
  levelPoints: byKeys(["national", "regional", "local", "unit"] as const, points),
  countryPoints: byKeys(["high", "medium", "low"] as const, points),
  programmePoints: byKeys(CONFIDENCES, points),
  signalPoints: byKeys(["djiDock", "unknownDock", "otherDock", "dockTender", "droneTender", "pilotOrProcurement", "expanded", "intent", "deployed", "grant", "waiver", "contact"] as const, points),
  confidenceFactor: byKeys(CONFIDENCES, factor),
  recency: z.array(z.object({ withinMonths: z.number().int().positive(), factor })).min(1),
  olderFactor: factor,
  tierCutoff: z.number().min(0).max(100),
  tier2IntentAboveWithFit: z.number().min(-1).max(100),
}) satisfies z.ZodType<ScoringParams>;

/** National, regional or local from the agency type (a person's size band wins). */
export const LEVEL_OF_TYPE: Record<AgencyType, ScoreLevel> = {
  police_national: "national",
  ministry_of_interior: "national",
  ministry_of_defence: "national",
  border_guard: "national",
  coast_guard: "national",
  customs: "national",
  military_police: "national",
  regional_government: "regional",
  emergency_management: "regional",
  fire: "regional",
  ems: "regional",
  search_and_rescue: "regional",
  corrections: "regional",
  port_authority: "regional",
  airport_operator: "regional",
  environment_agency: "regional",
  forestry: "regional",
  police_local: "local",
  municipality: "local",
  campus_public_safety: "local",
  // S-local-102: a country operating company works across its country (a person's size band wins).
  security_guarding: "national",
  security_monitoring: "national",
  security_integrator: "national",
  drone_security_operator: "national",
  aviation_security: "national",
  close_protection: "national",
  fire_and_security: "national",
};

const LEVEL_WORDS: Record<ScoreLevel, string> = { national: "national", regional: "regional", local: "local", unit: "a unit" };
const CONFIDENCE_WORDS: Record<ScoreConfidence, string> = {
  verified: "Verified",
  likely: "Likely",
  single_weak_source: "Single weak source",
  sources_disagree: "Sources disagree",
};

/** Months between an ISO date and today (0 for a future date). */
export function monthsAgo(iso: string, today: Date): number {
  const d = new Date(`${iso.slice(0, 10)}T00:00:00Z`);
  const months = (today.getUTCFullYear() - d.getUTCFullYear()) * 12 + (today.getUTCMonth() - d.getUTCMonth());
  return Math.max(0, months - (today.getUTCDate() < d.getUTCDate() ? 1 : 0));
}

export function recencyFactor(knownDate: string | null, today: Date, p: ScoringParams = DEFAULT_SCORING_PARAMS): number {
  if (!knownDate) return p.olderFactor;
  const m = monthsAgo(knownDate, today);
  return p.recency.find((b) => m < b.withinMonths)?.factor ?? p.olderFactor;
}

const DOCK_WORD = /dock|drone[\s-]*in[\s-]*a[\s-]*box|diab|drone[\s-]?(station|box|nest|hangar)|station d['’]accueil|dronestasjon|drönarstation|drohnenstation|stazione droni|estaci[oó]n de drones|stacj[aię] (dokuj|dron)/i;
const isDji = (v: string | null) => (v ?? "").trim().toLowerCase().startsWith("dji");
const isUnknown = (v: string | null) => ["", "unknown", "not named", "unnamed"].includes((v ?? "").trim().toLowerCase());

type Signal = { key: string; points: number; reason: string; claimId: string };

function signalOf(f: ScoreFact, p: ScoringParams): { key: string; base: number; what: string } | null {
  const s = p.signalPoints;
  switch (f.claimType) {
    case "dock_deployment":
      if (isDji(f.vendor)) return { key: "dji_dock", base: s.djiDock, what: "a DJI dock" };
      if (isUnknown(f.vendor)) return { key: "unknown_dock", base: s.unknownDock, what: "a dock (maker not named)" };
      return { key: "other_dock", base: s.otherDock, what: `a ${f.vendor} dock` };
    case "tender":
      return DOCK_WORD.test(f.title ?? "") ? { key: "dock_tender", base: s.dockTender, what: "a dock tender" } : { key: "drone_tender", base: s.droneTender, what: "a drone tender" };
    case "stage":
      if (f.stage === "pilot" || f.stage === "procurement") return { key: "stage_pilot", base: s.pilotOrProcurement, what: f.stage === "pilot" ? "a pilot" : "buying drones" };
      if (f.stage === "expanded") return { key: "stage_expanded", base: s.expanded, what: "an expanded programme" };
      if (f.stage === "intent") return { key: "stage_intent", base: s.intent, what: "a plan to use drones" };
      if (f.stage === "deployed") return { key: "stage_deployed", base: s.deployed, what: "drones in use" };
      return null;
    case "grant":
      return { key: "grant", base: s.grant, what: "a grant" };
    case "waiver":
      return { key: "waiver", base: s.waiver, what: "a flight permit" };
    default:
      return null;
  }
}

const round = (n: number) => Math.round(n);

/**
 * Rule 9.7 v3 tier from Fit and Intent (0–100). The one definition: `save_account_score` (SQL, S-local-88) computes
 * the same from the same rule_version params (parity test `tests/db/s-local-88-tier2-option-b.test.ts`).
 */
export function tierOf(fit: number, intent: number, p: Pick<ScoringParams, "tierCutoff" | "tier2IntentAboveWithFit"> = DEFAULT_SCORING_PARAMS): 1 | 2 | 3 {
  const hiFit = fit >= p.tierCutoff;
  const hiIntent = intent >= p.tierCutoff;
  if (hiFit && hiIntent) return 1;
  if (hiIntent || (hiFit && intent > p.tier2IntentAboveWithFit)) return 2;
  return 3;
}

export function scoreFitIntent(input: FitIntentInput, today: Date, p: ScoringParams = DEFAULT_SCORING_PARAMS): FitIntentScore {
  const items: ScoreItem[] = [];

  // ---- Fit
  if (input.agencyType) {
    items.push({ part: "fit", key: "segment", points: p.segmentPoints[input.agencyType] ?? 0, reason: "Segment from the agency type." });
    const level = input.sizeBand ?? LEVEL_OF_TYPE[input.agencyType];
    items.push({ part: "fit", key: "level", points: p.levelPoints[level], reason: `A ${LEVEL_WORDS[level]} body${input.sizeBand ? " (size set by hand)" : ""}.` });
  }
  const cp = input.countryPriority ?? "low";
  items.push({ part: "fit", key: "country", points: p.countryPoints[cp], reason: `Country priority ${cp}${input.countryPriority ? "" : " (not known)"}.` });
  const programme = input.facts
    .filter((f) => f.claimType === "stage" || f.claimType === "dock_deployment")
    .sort((a, b) => p.programmePoints[b.confidence] - p.programmePoints[a.confidence])[0];
  if (programme && p.programmePoints[programme.confidence] > 0) {
    items.push({ part: "fit", key: "programme", points: p.programmePoints[programme.confidence], reason: `Drone programme: ${CONFIDENCE_WORDS[programme.confidence]}.`, claimId: programme.id });
  }

  // ---- Intent: the strongest fact per kind of signal.
  const best = new Map<string, Signal>();
  for (const f of input.facts) {
    const sig = signalOf(f, p);
    if (!sig) continue;
    const conf = p.confidenceFactor[f.confidence];
    const rec = recencyFactor(f.knownDate, today, p);
    const points = sig.base * conf * rec;
    if (points <= 0) continue;
    const prev = best.get(sig.key);
    if (!prev || points > prev.points) {
      best.set(sig.key, { key: sig.key, points, claimId: f.id, reason: `${CONFIDENCE_WORDS[f.confidence]}: ${sig.what}${f.knownDate ? ` (${f.knownDate.slice(0, 7)})` : ""}.` });
    }
  }
  for (const s of best.values()) items.push({ part: "intent", key: s.key, points: round(s.points), reason: s.reason, claimId: s.claimId });
  if (input.contactStatuses.some((c) => c === "champion" || c === "decision_maker")) {
    items.push({ part: "intent", key: "contact", points: p.signalPoints.contact, reason: "A Champion or Decision maker is known." });
  }

  const sum = (part: "fit" | "intent") => Math.min(100, items.filter((i) => i.part === part).reduce((n, i) => n + i.points, 0));
  const fit = sum("fit");
  const intent = sum("intent");
  return { fit, intent, tier: tierOf(fit, intent, p), items };
}
