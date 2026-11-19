import "server-only";
import { cache } from "react";
import { z } from "zod";
import { type Confidence, type SourceTier } from "@/modules/claims";
import { type SignalPriorityRule } from "@/modules/recommendations";
import { requireUser } from "@/shared/auth/session";
import { createClient } from "@/shared/supabase/server";
import { conflictingGroupKeys, groupAnswers, type AnswerGroup, type ReviewQuestion, type VerifierVerdict } from "../rules/answers";
import { clusterFacts, clusterSummary, type ClusterStatus, type FactCluster, type KnownFact } from "../rules/fact-clusters";
import { getAccountClaims, getAccountCore, toDisagreementFact } from "./queries";
import { groupView, loadOpenAnswers, reviewBaseOf } from "./review";
import type { ReviewGroupView } from "./review-types";
import type { ClaimView } from "./types";

/**
 * Fact groups for one account (plan `contextual-reader-and-auto-accept.md` Part A, owner approved 18 Nov 2026).
 * The open suggestions of an account, joined across pages into one row per fact (`rules/fact-clusters.ts`), each
 * with its status against the facts we hold and its Signal priority (rule 9.15) if accepted now. Read-only; the
 * actions are in `fact-group-actions.ts`. Uses the signed-in person's client, like the review screen.
 */

export type FactGroupView = {
  /** Stable for the same open suggestions; pass `answerIds` to the actions, not the key. */
  key: string;
  question: ReviewQuestion;
  moneyKind: "tender" | "grant" | null;
  status: ClusterStatus;
  /** The accepted fact this repeats (known) or changes (changes). */
  matchedClaim: { id: string; sentence: string; when: string | null; confidence: Confidence } | null;
  /** Rule 9.15 if accepted now; words in `SIGNAL_WORDS.priorityRules` (words.ts). */
  priority: SignalPriorityRule | null;
  /** The confidence these pages alone would give the fact (rule 9.1). */
  wouldBe: Confidence;
  pageCount: number;
  originCount: number;
  bestTier: SourceTier | null;
  newestSeen: string | null;
  verdict: VerifierVerdict | null;
  /** The page shown first and accepted as the fact, then the others: the same view rows the review screen shows. */
  lead: ReviewGroupView;
  others: ReviewGroupView[];
  /** Every open answer id of the fact (all its pages): what Accept, Add as proof and Reject act on. */
  answerIds: string[];
  /** True when every page group in it would be accepted by "Accept all that agree" today. */
  agreed: boolean;
};

export type AccountFactGroups = {
  accountId: string;
  groups: FactGroupView[];
  counts: ReturnType<typeof clusterSummary>;
};

/** Accepted facts as the clustering needs them; person facts get their person from the claim row. */
export async function knownFactsOf(supabase: Awaited<ReturnType<typeof createClient>>, claims: ClaimView[]): Promise<KnownFact[]> {
  const personClaimIds = claims.filter((c) => c.claimType === "person_role").map((c) => c.id);
  const personOf = new Map<string, string | null>();
  for (let i = 0; i < personClaimIds.length; i += 200) {
    const { data, error } = await supabase.from("claim").select("id, subject_person_id").in("id", personClaimIds.slice(i, i + 200));
    if (error) throw new Error(`Could not load the people of the facts: ${error.message}`);
    for (const r of z.array(z.object({ id: z.uuid(), subject_person_id: z.uuid().nullable() })).parse(data)) personOf.set(r.id, r.subject_person_id);
  }
  return claims.map((c) => ({
    claimId: c.id,
    claimType: c.claimType,
    stage: c.stage,
    dock: c.dock,
    value: c.value,
    personId: personOf.get(c.id) ?? null,
    eventDateIso: c.eventDateIso,
    datePrecision: c.datePrecision,
  }));
}

/** Each page's root original (rule 9.1: copies of one article count once). */
export async function originsOf(supabase: Awaited<ReturnType<typeof createClient>>, itemIds: string[]): Promise<Map<string, string | null>> {
  const out = new Map<string, string | null>();
  const ids = [...new Set(itemIds)];
  for (let i = 0; i < ids.length; i += 200) {
    const { data, error } = await supabase.from("source_item").select("id, origin_item_id").in("id", ids.slice(i, i + 200));
    if (error) throw new Error(`Could not load the pages: ${error.message}`);
    for (const r of z.array(z.object({ id: z.uuid(), origin_item_id: z.uuid().nullable() })).parse(data)) out.set(r.id, r.origin_item_id);
  }
  return out;
}

/** Each account's known facts and page origins, once per request (the two lookups beyond the review base). */
const clusterInputsOf = cache(async (accountId: string, itemIdsKey: string, claimIdsKey: string) => {
  const supabase = await createClient();
  void accountId; // part of the cache key only
  const base = await reviewBaseOf(accountId);
  const claims = base.found ? base.claims.filter((c) => claimIdsKey.split(",").includes(c.id)) : [];
  return Promise.all([knownFactsOf(supabase, claims), originsOf(supabase, itemIdsKey ? itemIdsKey.split(",") : [])]);
});

/**
 * The pure clustering for an account (shared by the read and the actions). Without `answerIds` it starts from the
 * per-request `reviewBaseOf` the review screen already loaded; with them (the actions) it reads those answers fresh.
 */
export async function clusterAccount(supabase: Awaited<ReturnType<typeof createClient>>, accountId: string, opts: { answerIds?: string[] } = {}) {
  if (!opts.answerIds) {
    const base = await reviewBaseOf(accountId);
    if (!base.found) return null;
    const { account, claims, groups, conflicts } = base;
    const itemKey = [...new Set(groups.map((g) => g.sourceItemId))].sort().join(",");
    const [known, originOf] = await clusterInputsOf(account.id, itemKey, claims.map((c) => c.id).join(","));
    const clusters = clusterFacts(groups, known, conflicts, { originOf, dockStage: account.dockStage ?? null, now: new Date() });
    return { account, claims, groups, conflicts, clusters, base };
  }
  const lookup = await getAccountCore(accountId);
  if (lookup.status !== "found") return null;
  const account = lookup.account;
  const [claims, answers] = await Promise.all([getAccountClaims(account.id), loadOpenAnswers(supabase, account.id, opts.answerIds)]);
  const groups = groupAnswers(answers);
  const conflicts = conflictingGroupKeys(groups, claims.map(toDisagreementFact), account.anchorClaimId);
  const [known, originOf] = await Promise.all([knownFactsOf(supabase, claims), originsOf(supabase, groups.map((g) => g.sourceItemId))]);
  const clusters = clusterFacts(groups, known, conflicts, { originOf, dockStage: account.dockStage ?? null, now: new Date() });
  return { account, claims, groups, conflicts, clusters, base: null };
}

/** Everything the fact-group review needs for one account. */
export const getAccountFactGroups = cache(async (accountId: string): Promise<AccountFactGroups | null> => {
  await requireUser();
  const supabase = await createClient();
  const r = await clusterAccount(supabase, accountId);
  if (!r || !r.base) return null;
  const { claims, conflicts, clusters } = r;
  const { agreed, personNames, markedPeople, pageVendors } = r.base;
  const claimById = new Map(claims.map((c) => [c.id, c]));
  const view = (g: AnswerGroup) => groupView(g, conflicts as Set<string>, agreed, personNames, markedPeople, pageVendors);
  // "N facts from M AI suggestions": M counts the suggestions (answers), the same unit as the Review queue's
  // AI suggestions column (v_review_queue.open_answers); clusterSummary's `suggestions` counts page groups.
  const suggestions = new Set(clusters.flatMap((c) => c.answerIds)).size;
  return {
    accountId,
    counts: { ...clusterSummary(clusters), suggestions },
    groups: clusters.map((c: FactCluster) => {
      const m = c.matchedClaimId ? claimById.get(c.matchedClaimId) : undefined;
      return {
        key: c.key,
        question: c.question,
        moneyKind: c.moneyKind,
        status: c.status,
        matchedClaim: m ? { id: m.id, sentence: m.sentence, when: m.when, confidence: m.confidence } : null,
        priority: c.priority,
        wouldBe: c.wouldBe,
        pageCount: c.pageCount,
        originCount: c.originCount,
        bestTier: c.bestTier,
        newestSeen: c.newestSeen,
        verdict: c.verdict,
        lead: view(c.lead),
        others: c.groups.slice(1).map(view),
        answerIds: c.answerIds,
        agreed: c.groups.every((g) => agreed.has(g.key)),
      };
    }),
  };
});
