import type { LeadMissingPart } from "@/modules/leads";

/**
 * Account priority (owner decision 14), pure. No new score: Priority reuses
 * the tier (Fit + Intent), the lead qualification criteria (rule 9.12) and how recent
 * the account's buying signals are. Cut-offs from `rule_version 'priority'`.
 *  - High: Tier 1 or 2, at most one qualification criterion missing, and a
 *    buying signal within `highSignalDays`.
 *  - Medium: Tier 1 or 2, or a buying signal within `mediumSignalDays`.
 *  - Low: everything else.
 * Buying signals that count for recency: accepted facts, AI suggestions
 * pending review, tender notices and waivers (not research runs, warm introductions
 * or stale records, which are our own work or hygiene).
 */
export const PRIORITY_LEVELS = ["high", "medium", "low"] as const;
export type PriorityLevel = (typeof PRIORITY_LEVELS)[number];

export type PriorityParams = { highSignalDays: number; mediumSignalDays: number };
export const DEFAULT_PRIORITY_PARAMS: PriorityParams = { highSignalDays: 30, mediumSignalDays: 90 };

export const RECENCY_KINDS = ["stage", "tender", "grant", "initiative", "dock_deployment", "person_role", "waiver", "ai_suggestion", "tender_notice", "waiver_record"] as const;

export type PriorityInput = { tier: number | null; missing: readonly LeadMissingPart[]; latestSignalAt: string | null };

const DAY_MS = 86_400_000;

export function daysSince(iso: string | null, now: Date): number | null {
  if (!iso) return null;
  const t = Date.parse(iso);
  if (!Number.isFinite(t)) return null;
  return Math.max(0, Math.floor((now.getTime() - t) / DAY_MS));
}

export function priorityFor(input: PriorityInput, params: PriorityParams, now: Date): PriorityLevel {
  const goodTier = input.tier === 1 || input.tier === 2;
  const age = daysSince(input.latestSignalAt, now);
  if (goodTier && input.missing.length <= 1 && age !== null && age <= params.highSignalDays) return "high";
  if (goodTier || (age !== null && age <= params.mediumSignalDays)) return "medium";
  return "low";
}

export const priorityRank = (p: PriorityLevel) => PRIORITY_LEVELS.indexOf(p);
