import { z } from "zod";
import type { LeadMissingPart } from "@/modules/leads";

/**
 * Account priority (owner decision 14), pure. No new score: Priority reuses
 * the tier (Fit + Intent), the lead qualification criteria (rule 9.12) and how recent
 * the account's buying signals are. Cut-offs from `rule_version 'priority'`.
 *  - High: Tier 1 or 2, at most one qualification criterion missing, and a
 *    buying signal within `highSignalDays`.
 *  - Medium: Tier 1 or 2, or a buying signal within `mediumSignalDays`.
 *  - Low: everything else.
 * Buying signals that count for recency (S-local-77): accepted facts, tender notices and waivers, each dated by
 * when it happened (`signalHappenedOn`): a fact's stated event date, else its first proof page's publish date; a
 * notice's publish date; a waiver's issue date. Never the day we saved or accepted it; an undated row, an AI
 * suggestion pending review, and a date after today never count. Research runs, warm introductions, events
 * and stale records are our own work or hygiene and do not count either.
 */
export const PRIORITY_LEVELS = ["high", "medium", "low"] as const;
export type PriorityLevel = (typeof PRIORITY_LEVELS)[number];

export type PriorityParams = { highSignalDays: number; mediumSignalDays: number };
export const DEFAULT_PRIORITY_PARAMS: PriorityParams = { highSignalDays: 30, mediumSignalDays: 90 };
/** `rule_version 'priority'` params, parsed whole by `loadRuleParams` (a bad row throws). */
export const priorityParamsSchema = z.object({ highSignalDays: z.number().int().positive(), mediumSignalDays: z.number().int().positive() });

/** Fact kinds that count (v_account_timeline origin `fact`). */
export const RECENCY_FACT_KINDS = ["stage", "tender", "grant", "initiative", "dock_deployment", "person_role", "waiver"] as const;
export const RECENCY_KINDS = [...RECENCY_FACT_KINDS, "tender_notice", "waiver_record"] as const;

/** One v_account_timeline row as the recency rule reads it (`detail.happenedOn` / `publishedOn` / `issuedOn`). */
export type RecencyRow = { kind: string; origin: string; happenedOn?: string | null; publishedOn?: string | null; issuedOn?: string | null };

/** When a buying signal happened (yyyy-mm-dd), or null when it does not count for recency. */
export function signalHappenedOn(r: RecencyRow): string | null {
  const day = (v: string | null | undefined) => (v && /^\d{4}-\d{2}-\d{2}/.test(v) ? v.slice(0, 10) : null);
  if (r.origin === "fact" && (RECENCY_FACT_KINDS as readonly string[]).includes(r.kind)) return day(r.happenedOn);
  if (r.kind === "tender_notice") return day(r.publishedOn);
  if (r.kind === "waiver_record") return day(r.issuedOn);
  return null;
}

/** The newest buying signal that happened on or before today (UTC), or null. */
export function latestSignalOn(rows: readonly RecencyRow[], now: Date): string | null {
  const today = now.toISOString().slice(0, 10);
  let best: string | null = null;
  for (const r of rows) {
    const d = signalHappenedOn(r);
    if (d && d <= today && (best === null || d > best)) best = d;
  }
  return best;
}

export type PriorityInput = { tier: number | null; missing: readonly LeadMissingPart[]; latestSignalAt: string | null };

const DAY_MS = 86_400_000;

/** Whole days from `iso` to `now`; null when unknown or after now (a future date is never recent). */
export function daysSince(iso: string | null, now: Date): number | null {
  if (!iso) return null;
  const t = Date.parse(iso);
  if (!Number.isFinite(t) || t > now.getTime()) return null;
  return Math.floor((now.getTime() - t) / DAY_MS);
}

export function priorityFor(input: PriorityInput, params: PriorityParams, now: Date): PriorityLevel {
  const goodTier = input.tier === 1 || input.tier === 2;
  const age = daysSince(input.latestSignalAt, now);
  if (goodTier && input.missing.length <= 1 && age !== null && age <= params.highSignalDays) return "high";
  if (goodTier || (age !== null && age <= params.mediumSignalDays)) return "medium";
  return "low";
}

export const priorityRank = (p: PriorityLevel) => PRIORITY_LEVELS.indexOf(p);
