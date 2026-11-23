import { originOf as itemOrigin } from "@/modules/evidence";
import { tierRank, type Confidence, type SourceTier, type Stance } from "./vocab";

/**
 * Rules 9.1 (confirmation) and 9.2 (labels), v0.3:
 * - Origin of an item = coalesce(origin_item_id, id). Items sharing an origin
 *   count once, at the tier of the best item among them.
 * - Confirmed: one Primary supporting origin, or Strong supporting origins
 *   from `strongOriginsToConfirm` different origins. Every counted row has a quote.
 *   Owner, 23 Nov 2026 (rule 9.1 v5, `rule_version 'confidence'` v2): "any one source is also good from now on",
 *   so the live value is 1 and one Strong origin is Verified (it was 2).
 * - Likely: Strong origins below `strongOriginsToConfirm` (none while it is 1). Unverified: Weak only, or no support.
 * - Contradicted: a contradicting origin of equal or higher tier than the best
 *   supporting origin. It takes precedence over every other label.
 * - A lower-tier contradiction does not change the label; it sets `disputed`.
 * - AI-proposed evidence counts only once a person accepted it (`counts`).
 * Mirrored in SQL by recompute_confidence() (P3, parity-tested).
 */

export type EvidenceInput = {
  sourceItemId: string;
  /** Root original this item copies; null when the item is itself the original. */
  originItemId: string | null;
  tier: SourceTier;
  stance: Stance;
  quote: string;
  /** False for AI proposals not yet accepted. Defaults to true. */
  counts?: boolean;
};

export type ConfidenceParams = {
  /** Distinct Strong origins needed to confirm without a Primary (9.1). */
  strongOriginsToConfirm: number;
};

export const DEFAULT_CONFIDENCE_PARAMS: ConfidenceParams = { strongOriginsToConfirm: 1 };

export type ConfidenceResult = {
  label: Confidence;
  /** A lower-tier source contradicts; show both quotes side by side (9.2). */
  disputed: boolean;
  supportingOrigins: { primary: number; strong: number; weak: number };
  bestSupportingTier: SourceTier | null;
  bestContradictingTier: SourceTier | null;
};

/** Origin of an evidence row's source item; the definition lives in the evidence module. */
const originOf = (e: Pick<EvidenceInput, "sourceItemId" | "originItemId">) =>
  itemOrigin({ id: e.sourceItemId, originItemId: e.originItemId });

/** Best tier per distinct origin. */
function originTiers(rows: EvidenceInput[]): Map<string, SourceTier> {
  const byOrigin = new Map<string, SourceTier>();
  for (const row of rows) {
    const origin = originOf(row);
    const current = byOrigin.get(origin);
    if (!current || tierRank(row.tier) > tierRank(current)) byOrigin.set(origin, row.tier);
  }
  return byOrigin;
}

function bestTier(tiers: Iterable<SourceTier>): SourceTier | null {
  let best: SourceTier | null = null;
  for (const t of tiers) if (!best || tierRank(t) > tierRank(best)) best = t;
  return best;
}

export function computeConfidence(
  evidence: readonly EvidenceInput[],
  params: ConfidenceParams = DEFAULT_CONFIDENCE_PARAMS,
): ConfidenceResult {
  const counted = evidence.filter((e) => e.counts !== false && e.quote.trim().length > 0);
  const support = originTiers(counted.filter((e) => e.stance === "supports"));
  const contra = originTiers(counted.filter((e) => e.stance === "contradicts"));

  const supportingOrigins = { primary: 0, strong: 0, weak: 0 };
  for (const tier of support.values()) supportingOrigins[tier] += 1;

  const bestSupportingTier = bestTier(support.values());
  const bestContradictingTier = bestTier(contra.values());

  const contradicted =
    bestContradictingTier !== null &&
    (bestSupportingTier === null || tierRank(bestContradictingTier) >= tierRank(bestSupportingTier));

  let label: Confidence;
  if (contradicted) label = "sources_disagree";
  else if (supportingOrigins.primary > 0) label = "verified";
  else if (supportingOrigins.strong >= params.strongOriginsToConfirm) label = "verified";
  else if (supportingOrigins.strong >= 1) label = "likely";
  else label = "single_weak_source";

  return {
    label,
    disputed: bestContradictingTier !== null && !contradicted,
    supportingOrigins,
    bestSupportingTier,
    bestContradictingTier,
  };
}

/** An approver/admin override wins and is shown as manual (FR-SIG-3). */
export function effectiveConfidence(computed: Confidence, override: Confidence | null): {
  label: Confidence;
  isManual: boolean;
} {
  return override ? { label: override, isManual: true } : { label: computed, isManual: false };
}
