import "server-only";
import { z } from "zod";
import type { SupabaseClient } from "@supabase/supabase-js";
import { requireUser } from "@/shared/auth/session";
import type { Database, Json } from "@/shared/db/types";
import { selectIn } from "@/shared/paging";
import { loadRuleParams } from "@/shared/rule-params";
import { createClient } from "@/shared/supabase/server";
import { AGENCY_TYPES } from "../rules/agency-type";
import {
  DEFAULT_SCORING_PARAMS,
  scoreFitIntent,
  scoringParamsSchema,
  type FitIntentInput,
  type ScoreConfidence,
  type ScoreCountryPriority,
  type ScoreFact,
  type ScoreLevel,
  type ScoringParams,
} from "../rules/fit-intent";

// Fit + Intent (owner decision 25, rule 9.7 v2, S-local-56). Reads accepted facts, contacts and the country's
// priority, runs the pure rule and saves with the audited `save_account_score` RPC. One path for a person's
// client, the Auto-accept user and the service role (the radar's nightly scoring lane).

type Db = SupabaseClient<Database>;

export const SCORE_MESSAGES = {
  noProfile: "Set the agency type to score this agency.",
  notFound: "This agency was not found.",
  failed: "The score could not be saved. Try again.",
} as const;

export type ScoringRules = { ruleVersionId: string; params: ScoringParams };

/** The live `rule_version 'scoring'` row, deep-merged over the defaults and parsed whole (a bad row throws). */
export async function loadScoringRules(db: Db): Promise<ScoringRules> {
  const r = await loadRuleParams(db, "scoring", scoringParamsSchema, { defaults: DEFAULT_SCORING_PARAMS, missing: "throw" });
  // missing: "throw" → a live row exists, so its id is set.
  return { ruleVersionId: r.ruleVersionId ?? "", params: r.params as ScoringParams };
}

export type SeenDate = { seenDate: string | null; seenFromPublishDate: boolean };
const seenRowSchema = z.object({ claim_id: z.uuid().nullable(), seen_date: z.string().nullable(), seen_from_publish_date: z.boolean().nullable() });

/** When each fact was first seen (S-local-12, `v_claim_dates`). Chunked so the `in` filter stays short. */
export async function loadSeenDates(db: Db, claimIds: string[]): Promise<Map<string, SeenDate>> {
  const out = new Map<string, SeenDate>();
  for (let i = 0; i < claimIds.length; i += 100) {
    const { data, error } = await db.from("v_claim_dates").select("claim_id, seen_date, seen_from_publish_date").in("claim_id", claimIds.slice(i, i + 100));
    if (error) throw new Error(`Could not load fact dates: ${error.message}`);
    for (const r of z.array(seenRowSchema).parse(data)) {
      if (r.claim_id) out.set(r.claim_id, { seenDate: r.seen_date, seenFromPublishDate: r.seen_from_publish_date ?? false });
    }
  }
  return out;
}

const profileRow = z.object({
  account_id: z.uuid(),
  agency_type: z.enum(AGENCY_TYPES).nullable(),
  size_band: z.enum(["unit", "local", "regional", "national"]).nullable(),
  tier: z.number().int().nullable(),
});
const claimRow = z.object({
  id: z.uuid(),
  subject_account_id: z.uuid(),
  claim_type: z.string(),
  stage: z.string().nullable(),
  value: z.unknown(),
  confidence: z.string(),
  confidence_override: z.string().nullable(),
});
const knownRow = z.object({ claim_id: z.uuid().nullable(), known_date: z.string().nullable() });
const PRIORITIES = ["high", "medium", "low"] as const;

const chunks = <T,>(list: T[], n: number) => Array.from({ length: Math.ceil(list.length / n) }, (_, i) => list.slice(i * n, i * n + n));
const str = (v: unknown, k: string) => (v && typeof v === "object" && typeof (v as Record<string, unknown>)[k] === "string" ? ((v as Record<string, unknown>)[k] as string) : null);

/** Country → effective priority (a person's value wins), from `v_country_market`. */
async function loadCountryPriorities(db: Db): Promise<Map<string, ScoreCountryPriority>> {
  const { data, error } = await db.from("v_country_market").select("country_code, computed_priority, priority_override").limit(1000);
  if (error) throw new Error(`Could not load country priorities: ${error.message}`);
  const out = new Map<string, ScoreCountryPriority>();
  for (const r of data ?? []) {
    const p = r.priority_override ?? r.computed_priority;
    if (r.country_code && p && (PRIORITIES as readonly string[]).includes(p)) out.set(r.country_code, p as ScoreCountryPriority);
  }
  return out;
}

/** Inputs for up to ~200 accounts in a few reads. Accounts with no profile or agency type are left out. */
async function loadInputs(db: Db, accountIds: string[], countries: Map<string, ScoreCountryPriority>): Promise<Map<string, { input: FitIntentInput; tier: number | null }>> {
  const out = new Map<string, { input: FitIntentInput; tier: number | null }>();
  if (accountIds.length === 0) return out;
  // Remediation plan Phase 6: facts and contacts were one `.limit(10_000)` read each, which PostgREST cut at 1,000
  // rows without a word (200 accounts with many facts were scored on part of them). Now paged, by id.
  const [profiles, accounts, claimRows, contactRows] = await Promise.all([
    db.from("account_dfr_profile").select("account_id, agency_type, size_band, tier").in("account_id", accountIds),
    db.from("account").select("id, country_code").in("id", accountIds),
    selectIn(accountIds, (chunk, from, to) =>
      db
        .from("claim")
        .select("id, subject_account_id, claim_type, stage, value, confidence, confidence_override")
        .in("subject_account_id", chunk)
        .eq("program", "dfr")
        .neq("status", "archived")
        .in("claim_type", ["stage", "tender", "grant", "dock_deployment", "waiver"])
        .order("id")
        .range(from, to),
      { what: "scoring facts", cap: 200_000 },
    ),
    selectIn(accountIds, (chunk, from, to) => db.from("champion").select("agency_account_id, contact_status").in("agency_account_id", chunk).order("id").range(from, to), { what: "scoring contacts", cap: 200_000 }),
  ]);
  for (const r of [profiles, accounts]) if (r.error) throw new Error(`Could not load scoring inputs: ${r.error.message}`);
  const contacts = { data: contactRows };
  const facts = z.array(claimRow).parse(claimRows);
  const known = new Map<string, string | null>();
  for (const ids of chunks(facts.map((f) => f.id), 100)) {
    const { data, error } = await db.from("v_claim_dates").select("claim_id, known_date").in("claim_id", ids);
    if (error) throw new Error(`Could not load fact dates: ${error.message}`);
    for (const r of z.array(knownRow).parse(data)) if (r.claim_id) known.set(r.claim_id, r.known_date);
  }
  const countryOf = new Map((accounts.data ?? []).map((a) => [a.id, a.country_code]));
  const factsOf = new Map<string, ScoreFact[]>();
  for (const c of facts) {
    const f: ScoreFact = {
      id: c.id,
      claimType: c.claim_type,
      stage: c.stage,
      vendor: str(c.value, "vendor"),
      title: str(c.value, "title"),
      confidence: (c.confidence_override ?? c.confidence) as ScoreConfidence,
      knownDate: known.get(c.id) ?? null,
    };
    factsOf.set(c.subject_account_id, [...(factsOf.get(c.subject_account_id) ?? []), f]);
  }
  const statusesOf = new Map<string, (string | null)[]>();
  for (const c of contacts.data ?? []) statusesOf.set(c.agency_account_id, [...(statusesOf.get(c.agency_account_id) ?? []), c.contact_status]);
  for (const p of z.array(profileRow).parse(profiles.data)) {
    if (!p.agency_type) continue;
    const cc = countryOf.get(p.account_id) ?? null;
    out.set(p.account_id, {
      tier: p.tier,
      input: {
        agencyType: p.agency_type,
        sizeBand: p.size_band as ScoreLevel | null,
        countryPriority: cc ? (countries.get(cc) ?? null) : null,
        facts: factsOf.get(p.account_id) ?? [],
        contactStatuses: statusesOf.get(p.account_id) ?? [],
      },
    });
  }
  return out;
}

/** One account's score input (the review screen's impact preview); null with no profile or agency type. */
export async function loadScoreInput(db: Db, accountId: string): Promise<{ input: FitIntentInput; tier: number | null } | null> {
  const inputs = await loadInputs(db, [accountId], await loadCountryPriorities(db));
  return inputs.get(accountId) ?? null;
}

export type RefreshScoreResult = { ok: true; score: number | null; tier: number | null; tierChanged: boolean } | { ok: false; message: string };
export type ScoreRunResult = { checked: number; tierChanged: number; failed: number; failures: string[] };

/** Scores the given accounts (any number; read in batches of 200, saved 8 at a time). */
export async function scoreAccountsWith(db: Db, accountIds: string[], rules?: ScoringRules): Promise<{ result: ScoreRunResult; byId: Map<string, RefreshScoreResult> }> {
  const r = rules ?? (await loadScoringRules(db));
  const countries = await loadCountryPriorities(db);
  const today = new Date();
  const result: ScoreRunResult = { checked: 0, tierChanged: 0, failed: 0, failures: [] };
  const byId = new Map<string, RefreshScoreResult>();
  for (const batch of chunks([...new Set(accountIds)], 200)) {
    const inputs = await loadInputs(db, batch, countries);
    for (const id of batch) if (!inputs.has(id)) byId.set(id, { ok: false, message: SCORE_MESSAGES.noProfile });
    const entries = [...inputs];
    for (const group of chunks(entries, 8)) {
      await Promise.all(
        group.map(async ([id, { input, tier }]) => {
          const s = scoreFitIntent(input, today, r.params);
          const { data, error } = await db.rpc("save_account_score", {
            p_account_id: id,
            p_fit: s.fit,
            p_intent: s.intent,
            p_breakdown: { fit: s.fit, intent: s.intent, items: s.items } as unknown as Json,
            p_rule_version_id: r.ruleVersionId,
          });
          result.checked += 1;
          if (error) {
            result.failed += 1;
            if (result.failures.length < 5) result.failures.push(`${id}: ${error.message}`);
            byId.set(id, { ok: false, message: SCORE_MESSAGES.failed });
            return;
          }
          const saved = z.object({ score: z.number().nullable(), tier: z.number().int().nullable() }).catch({ score: null, tier: null }).parse(data);
          if (saved.tier !== tier) result.tierChanged += 1;
          byId.set(id, { ok: true, score: saved.score, tier: saved.tier, tierChanged: saved.tier !== tier });
        }),
      );
    }
  }
  return { result, byId };
}

/** Re-scores one agency as the signed-in person. Call it after a fact or contact of the agency changes. */
export async function refreshScore(accountId: string): Promise<RefreshScoreResult> {
  await requireUser();
  return refreshScoreWith(await createClient(), accountId);
}

/** refreshScore with the caller's client (the Auto-accept job); the caller has checked the session. */
export async function refreshScoreWith(db: Db, accountId: string): Promise<RefreshScoreResult> {
  if (!z.uuid().safeParse(accountId).success) return { ok: false, message: SCORE_MESSAGES.notFound };
  const { byId } = await scoreAccountsWith(db, [accountId]);
  return byId.get(accountId) ?? { ok: false, message: SCORE_MESSAGES.noProfile };
}

/** Every account with a DFR profile (paged). */
async function allProfileIds(db: Db): Promise<string[]> {
  const ids: string[] = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await db.from("account_dfr_profile").select("account_id").order("account_id").range(from, from + 999);
    if (error) throw new Error(`Could not list agencies: ${error.message}`);
    ids.push(...(data ?? []).map((r) => r.account_id));
    if ((data ?? []).length < 1000) return ids;
  }
}

/** Re-scores every agency as the signed-in person (Settings › Scoring › Re-check all scores). */
export async function refreshAllScores(): Promise<ScoreRunResult> {
  await requireUser();
  const db = await createClient();
  return (await scoreAccountsWith(db, await allProfileIds(db))).result;
}

/** The radar's nightly scoring lane (service role): every account, so Intent also decays as signals age. */
export async function scoreAllAccountsJob(db: Db): Promise<ScoreRunResult> {
  return (await scoreAccountsWith(db, await allProfileIds(db))).result;
}

// --- The account Overview's Score card (remediation plan Phase 5 item 2) -----------------------------------------

const breakdownSchema = z
  .object({
    items: z
      .array(z.object({ part: z.enum(["fit", "intent"]), key: z.string(), points: z.number(), reason: z.string(), claimId: z.string().optional() }))
      .catch([]),
  })
  .catch({ items: [] });

export type AccountScore = {
  fit: number | null;
  intent: number | null;
  /** The tier the screen uses: set by hand, else computed. */
  tier: number | null;
  /** The tier Fit and Intent give (null before the first scoring). */
  computedTier: number | null;
  cutoff: number;
  /** Tier 2 with Fit at the cut-off needs Intent above this (rule 9.7 v3, option B: 0). */
  intentAboveWithFit: number;
  scoredAt: string | null;
  items: { part: "fit" | "intent"; key: string; points: number; reason: string; claimId: string | null }[];
  /** A person's tier, with who set it, when and why (audit_log via `tier_set_by_hand`). */
  setByHand: { tier: number; by: string | null; at: string | null; reason: string | null } | null;
  hasProfile: boolean;
};

/** Fit, Intent, the reasons and the tier for one account, read live (not the precomputed list) so Re-check shows at once. */
export async function getAccountScore(accountId: string): Promise<AccountScore> {
  await requireUser();
  const db = await createClient();
  const [prof, hand, rules] = await Promise.all([
    db.from("account_dfr_profile").select("fit_score, intent_score, tier, fit_override, score_breakdown, scored_at").eq("account_id", accountId).maybeSingle(),
    db.rpc("tier_set_by_hand", { p_account_id: accountId }).maybeSingle(),
    // A missing or bad scoring row shows on the Score card's error boundary (was: the defaults in silence).
    loadScoringRules(db),
  ]);
  if (prof.error) throw new Error(`Could not load the score: ${prof.error.message}`);
  if (hand.error) throw new Error(`Could not load who set the tier: ${hand.error.message}`);
  const p = prof.data;
  const items = breakdownSchema.parse(p?.score_breakdown ?? {}).items.map((i) => ({ ...i, points: Math.round(i.points), claimId: i.claimId ?? null }));
  const h = hand.data;
  return {
    fit: p?.fit_score ?? null,
    intent: p?.intent_score ?? null,
    tier: p ? (p.fit_override ?? p.tier ?? null) : null,
    computedTier: p?.tier ?? null,
    cutoff: rules.params.tierCutoff,
    intentAboveWithFit: rules.params.tier2IntentAboveWithFit,
    scoredAt: p?.scored_at ?? null,
    items,
    setByHand: p?.fit_override && h ? { tier: p.fit_override, by: h.by_name, at: h.at, reason: h.reason } : p?.fit_override ? { tier: p.fit_override, by: null, at: null, reason: null } : null,
    hasProfile: Boolean(p),
  };
}
