import "server-only";
import { z } from "zod";
import { CHAMPION_STATUSES } from "@/modules/champions";
import { CONFIDENCE_LABELS, DFR_STAGES } from "@/modules/claims";
import { DEFAULT_LEAD_PARAMS } from "@/modules/leads";
import { SENIORITY_LEVELS } from "@/modules/people";
import { requireUser } from "@/shared/auth/session";
import { createClient } from "@/shared/supabase/server";
import type { Json } from "@/shared/db/types";
import { AGENCY_TYPES } from "../rules/agency-type";
import {
  DEFAULT_SCUBA_PARAMS,
  DEFAULT_TIER_CUTOFFS,
  scubaManualSchema,
  scubaParamsSchema,
  suggestScuba,
  tierCutoffsSchema,
  type ScubaInput,
  type ScubaManual,
  type ScubaParams,
  type TierCutoffs,
} from "../rules/scuba";

// SCUBA suggestions (owner decision 7, S-local-9). Runs as the signed-in user:
// reads accepted facts through RLS, runs the pure rule and saves the result with
// the audited `save_scuba_suggestion` RPC. Manual parts are never touched.

type Supabase = Awaited<ReturnType<typeof createClient>>;
type DbError = { code?: string | null; message?: string | null; hint?: string | null };

export const SCUBA_MESSAGES = {
  noProfile: "Set the agency type to score this agency.",
  noPermission: "You don't have permission to change scores.",
  notFound: "That agency no longer exists. Reload the page and try again.",
  reasonNeeded: "Say why you set it.",
  badValue: "One of the values is not allowed. Check the form and try again.",
} as const;

/** DB errors from the SCUBA RPCs in plain words. */
export function plainScubaError(error: DbError): string {
  if (error.hint === "no_profile") return SCUBA_MESSAGES.noProfile;
  if (error.message?.includes("say why")) return SCUBA_MESSAGES.reasonNeeded;
  switch (error.code) {
    case "42501":
      return SCUBA_MESSAGES.noPermission;
    case "P0002":
    case "23503":
      return SCUBA_MESSAGES.notFound;
    case "22023":
    case "23514":
    case "22P02":
      return SCUBA_MESSAGES.badValue;
    default:
      return "Could not save the score. Try again.";
  }
}

// ---------------------------------------------------------------------------
// Rule versions
// ---------------------------------------------------------------------------

export type ScubaRuleContext = { ruleVersionId: string; params: ScubaParams; cutoffs: TierCutoffs };

async function currentRuleVersion(supabase: Supabase, rule: "score_weights" | "tier_cutoffs") {
  const now = new Date().toISOString();
  const { data, error } = await supabase
    .from("rule_version")
    .select("id, params")
    .eq("rule", rule)
    .eq("program", "dfr")
    .lte("valid_from", now)
    .or(`valid_to.is.null,valid_to.gt.${now}`)
    .order("version", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error) throw new Error(`Could not load the ${rule} rule: ${error.message}`);
  return z.object({ id: z.uuid(), params: z.unknown() }).nullable().parse(data);
}

/** The live SCUBA params (`score_weights` v2) and tier cut-offs. */
export async function loadScubaRules(supabase?: Supabase): Promise<ScubaRuleContext> {
  const db = supabase ?? (await createClient());
  const [weights, cutoffs] = await Promise.all([
    currentRuleVersion(db, "score_weights"),
    currentRuleVersion(db, "tier_cutoffs"),
  ]);
  if (!weights) throw new Error("No live SCUBA rule version.");
  const parsed = scubaParamsSchema.safeParse(weights.params);
  return {
    ruleVersionId: weights.id,
    params: { ...(parsed.success ? parsed.data : DEFAULT_SCUBA_PARAMS), dockVendors: DEFAULT_LEAD_PARAMS.dockVendors },
    cutoffs: cutoffs ? tierCutoffsSchema.catch(DEFAULT_TIER_CUTOFFS).parse(cutoffs.params) : DEFAULT_TIER_CUTOFFS,
  };
}

// ---------------------------------------------------------------------------
// Inputs (accepted facts only)
// ---------------------------------------------------------------------------

const profileSchema = z.object({
  account_id: z.uuid(),
  canonical_name: z.string(),
  agency_type: z.enum(AGENCY_TYPES).nullable(),
  size_band: z.string().nullable(),
  stage: z.enum(DFR_STAGES).nullable(),
  stage_event_date: z.string().nullable(),
  tier: z.number().int().nullable(),
  scuba_manual: z.unknown(),
});

const claimSchema = z.object({
  id: z.uuid(),
  claim_type: z.enum(["stage", "tender", "grant", "dock_deployment"]),
  value: z.unknown(),
  stage: z.enum(DFR_STAGES).nullable(),
  event_date: z.string().nullable(),
  date_precision: z.enum(["day", "month", "year"]).nullable(),
  confidence: z.enum(CONFIDENCE_LABELS),
  confidence_override: z.enum(CONFIDENCE_LABELS).nullable(),
});

const valueSchema = z
  .object({
    vendor: z.string().nullish(),
    model: z.string().nullish(),
    count: z.number().nullish(),
    site: z.string().nullish(),
    title: z.string().nullish(),
    programme: z.string().nullish(),
  })
  .partial()
  .catch({});

const championSchema = z.object({
  person_id: z.uuid(),
  status: z.enum(CHAMPION_STATUSES),
  buying_role: z.string().nullable(),
  person: z.object({ full_name: z.string() }).nullable(),
});

const jobSchema = z.object({ person_id: z.uuid(), seniority_level: z.enum(SENIORITY_LEVELS).nullable() });

const seenRowSchema = z.object({
  claim_id: z.uuid().nullable(),
  seen_date: z.string().nullable(),
  seen_from_publish_date: z.boolean().nullable(),
});

export type SeenDate = { seenDate: string | null; seenFromPublishDate: boolean };

/**
 * When each fact was first seen (S-local-12, `v_claim_dates`): the earliest
 * supporting page's publish date, else the day it was saved. Chunked so the
 * `in` filter stays short.
 */
export async function loadSeenDates(supabase: Supabase, claimIds: string[]): Promise<Map<string, SeenDate>> {
  const out = new Map<string, SeenDate>();
  for (let i = 0; i < claimIds.length; i += 100) {
    const { data, error } = await supabase
      .from("v_claim_dates")
      .select("claim_id, seen_date, seen_from_publish_date")
      .in("claim_id", claimIds.slice(i, i + 100));
    if (error) throw new Error(`Could not load fact dates: ${error.message}`);
    for (const r of z.array(seenRowSchema).parse(data)) {
      if (r.claim_id) out.set(r.claim_id, { seenDate: r.seen_date, seenFromPublishDate: r.seen_from_publish_date ?? false });
    }
  }
  return out;
}

const LEVEL_RANK: Record<string, number> = Object.fromEntries(SENIORITY_LEVELS.map((l, i) => [l, i]));

/** Loads one agency's SCUBA input; null when it has no DFR profile. */
export async function loadScubaInput(
  supabase: Supabase,
  accountId: string,
): Promise<{ input: ScubaInput; tier: number | null; manual: ScubaManual } | null> {
  const profileRes = await supabase
    .from("v_dfr_account_profile")
    .select("account_id, canonical_name, agency_type, size_band, stage, stage_event_date, tier, scuba_manual")
    .eq("account_id", accountId)
    .maybeSingle();
  if (profileRes.error) throw new Error(`Could not load the agency: ${profileRes.error.message}`);
  const profile = profileSchema.nullable().parse(profileRes.data);
  if (!profile?.agency_type) return null;

  const [claimsRes, championsRes] = await Promise.all([
    supabase
      .from("claim")
      .select("id, claim_type, value, stage, event_date, date_precision, confidence, confidence_override")
      .eq("subject_account_id", accountId)
      .eq("program", "dfr")
      .neq("status", "archived")
      .in("claim_type", ["stage", "tender", "grant", "dock_deployment"])
      .limit(1000),
    supabase
      .from("champion")
      .select("person_id, status, buying_role, person(full_name)")
      .eq("agency_account_id", accountId)
      .neq("status", "lost")
      .limit(500),
  ]);
  if (claimsRes.error) throw new Error(`Could not load facts: ${claimsRes.error.message}`);
  if (championsRes.error) throw new Error(`Could not load champions: ${championsRes.error.message}`);
  const claims = z.array(claimSchema).parse(claimsRes.data);
  const champions = z.array(championSchema).parse(championsRes.data);
  const seen = await loadSeenDates(supabase, claims.map((c) => c.id));

  // The most senior current job of each champion at this agency.
  const levelOf = new Map<string, string>();
  if (champions.length > 0) {
    const jobsRes = await supabase
      .from("employment")
      .select("person_id, seniority_level")
      .eq("account_id", accountId)
      .is("end_date", null)
      .in("person_id", champions.map((c) => c.person_id))
      .limit(1000);
    if (jobsRes.error) throw new Error(`Could not load jobs: ${jobsRes.error.message}`);
    for (const j of z.array(jobSchema).parse(jobsRes.data)) {
      if (!j.seniority_level) continue;
      const prev = levelOf.get(j.person_id);
      if (prev === undefined || (LEVEL_RANK[j.seniority_level] ?? 99) < (LEVEL_RANK[prev] ?? 99)) {
        levelOf.set(j.person_id, j.seniority_level);
      }
    }
  }

  const input: ScubaInput = {
    accountName: profile.canonical_name,
    agencyType: profile.agency_type,
    sizeBand: profile.size_band,
    currentStage: profile.stage ? { stage: profile.stage, eventDate: profile.stage_event_date } : null,
    stageFacts: [],
    docks: [],
    money: [],
    champions: champions.map((c) => ({
      name: c.person?.full_name ?? "Someone",
      status: c.status,
      buyingRole: c.buying_role,
      level: levelOf.get(c.person_id) ?? null,
    })),
  };
  for (const c of claims) {
    const confidence = c.confidence_override ?? c.confidence;
    const s = seen.get(c.id);
    const dated = {
      eventDate: c.event_date,
      datePrecision: c.date_precision,
      seenDate: s?.seenDate ?? null,
      seenFromPublishDate: s?.seenFromPublishDate ?? false,
      confidence,
    };
    const v = valueSchema.parse(c.value ?? {});
    if (c.claim_type === "stage" && c.stage) input.stageFacts.push({ ...dated, stage: c.stage });
    else if (c.claim_type === "dock_deployment")
      input.docks.push({ ...dated, vendor: v.vendor ?? null, model: v.model ?? null, count: v.count ?? null, site: v.site ?? null });
    else if (c.claim_type === "tender") input.money.push({ ...dated, kind: "tender", title: v.title ?? null });
    else if (c.claim_type === "grant") input.money.push({ ...dated, kind: "grant", title: v.programme ?? null });
  }
  return { input, tier: profile.tier, manual: scubaManualSchema.parse(profile.scuba_manual ?? {}) };
}

// ---------------------------------------------------------------------------
// Refresh
// ---------------------------------------------------------------------------

export type RefreshScubaResult =
  | { ok: true; score: number | null; tier: number | null; tierChanged: boolean }
  | { ok: false; message: string };

async function refreshOne(supabase: Supabase, accountId: string, rules: ScubaRuleContext): Promise<RefreshScubaResult> {
  const loaded = await loadScubaInput(supabase, accountId);
  if (!loaded) return { ok: false, message: SCUBA_MESSAGES.noProfile };
  const breakdown = suggestScuba(loaded.input, rules.params, new Date());
  const { data, error } = await supabase.rpc("save_scuba_suggestion", {
    p_account_id: accountId,
    p_breakdown: breakdown as unknown as Json,
    p_rule_version_id: rules.ruleVersionId,
  });
  if (error) return { ok: false, message: plainScubaError(error) };
  const saved = z
    .object({ score: z.number().int().nullable(), tier: z.number().int().nullable() })
    .catch({ score: null, tier: null })
    .parse(data);
  return { ok: true, ...saved, tierChanged: saved.tier !== loaded.tier };
}

/**
 * Re-suggests one agency's SCUBA parts from its accepted facts and saves them.
 * Call it after a fact or champion of the agency changes. Hand-set parts win
 * and are never touched. Returns a plain message when it cannot score.
 */
export async function refreshScuba(accountId: string): Promise<RefreshScubaResult> {
  await requireUser();
  if (!z.uuid().safeParse(accountId).success) return { ok: false, message: SCUBA_MESSAGES.notFound };
  const supabase = await createClient();
  return refreshOne(supabase, accountId, await loadScubaRules(supabase));
}

export type RefreshAllScubaResult = { checked: number; tierChanged: number; failed: number };

const PAGE = 1000;

/** Re-checks every agency with a DFR profile (paged, ≤ 1000 per request). */
export async function refreshAllScuba(): Promise<RefreshAllScubaResult> {
  await requireUser();
  const supabase = await createClient();
  const rules = await loadScubaRules(supabase);
  const result: RefreshAllScubaResult = { checked: 0, tierChanged: 0, failed: 0 };

  for (let from = 0; ; from += PAGE) {
    const { data, error } = await supabase
      .from("account_dfr_profile")
      .select("account_id")
      .order("account_id")
      .range(from, from + PAGE - 1);
    if (error) throw new Error(`Could not list agencies: ${error.message}`);
    const ids = z.array(z.object({ account_id: z.uuid() })).parse(data).map((r) => r.account_id);

    // A few at a time: each agency is a handful of small reads and one RPC.
    for (let i = 0; i < ids.length; i += 5) {
      const results = await Promise.all(ids.slice(i, i + 5).map((id) => refreshOne(supabase, id, rules)));
      for (const r of results) {
        if (!r.ok) {
          // Merged agencies have a profile but no row in the view: not a failure.
          if (r.message !== SCUBA_MESSAGES.noProfile) result.failed += 1;
          continue;
        }
        result.checked += 1;
        if (r.tierChanged) result.tierChanged += 1;
      }
    }
    if (ids.length < PAGE) break;
  }
  return result;
}
