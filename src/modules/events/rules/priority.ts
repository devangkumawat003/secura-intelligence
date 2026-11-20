import { z } from "zod";

/**
 * Event priority (S-local-91, owner 19 Nov 2026; rule_version 'event_priority').
 * Plain counts, no weighted score (owner decision 15):
 * - High: a priority partner attends, or highAccounts or more of our accounts attend, or the event has highAttendees or
 *   more attendees (v3, owner 19 Nov 2026: "the priority should also include scale of an event");
 * - Medium: any other partner attends, or mediumAccounts or more accounts attend, or mediumAttendees or more attendees;
 * Attendees = the event size figure shown on screen (S-local-90: this edition's, else the series' latest earlier one);
 * a Pending review figure counts only while countPendingFigures is on.
 * - Low: the rest. While requireSegment is on, an event whose series has no DFR / SSP segment set is Low.
 * v5 (owner, 20 Nov 2026): with priorityPartnerTargetCountriesOnly on, a priority partner makes an event High only in a
 * country where we hold target accounts (Tier 1 or 2); elsewhere it counts as any other partner (Medium).
 */
export const EVENT_PRIORITIES = ["high", "medium", "low"] as const;
export type EventPriority = (typeof EVENT_PRIORITIES)[number];

export const eventPriorityParamsSchema = z.object({
  highAccounts: z.number().int().min(1),
  mediumAccounts: z.number().int().min(1),
  requireSegment: z.boolean(),
  /** v3: attendee thresholds (absent in v1 / v2 = scale not used). */
  highAttendees: z.number().int().min(1).optional(),
  mediumAttendees: z.number().int().min(1).optional(),
  countPendingFigures: z.boolean().optional(),
  /** v4 (owner, 19 Nov 2026): the account thresholds count only accounts of these tiers (absent = every account). */
  accountTiers: z.array(z.number().int().min(1).max(3)).optional(),
  /** v5 (owner, 20 Nov 2026): a priority partner gives High only where we hold target accounts (absent = everywhere). */
  priorityPartnerTargetCountriesOnly: z.boolean().optional(),
});

/** How many attending accounts count toward priority under these params (v4: only the listed tiers). */
export function priorityAccounts(tiers: ReadonlyArray<number | null>, p: EventPriorityParams): number {
  return p.accountTiers ? tiers.filter((t) => t !== null && p.accountTiers?.includes(t)).length : tiers.length;
}
export type EventPriorityParams = z.infer<typeof eventPriorityParamsSchema>;

/** Used only when the rule_version row cannot be read; the same values as v1. */
export const DEFAULT_EVENT_PRIORITY_PARAMS: EventPriorityParams = { highAccounts: 4, mediumAccounts: 1, requireSegment: true };

export type EventPriorityInput = {
  segments: readonly string[];
  priorityPartners: number;
  otherPartners: number;
  accounts: number;
  /** Attendees from the size figure, already left out by the caller when it may not count (null = none). */
  attendees?: number | null;
  /** v5: the event's country has target accounts (Tier 1 or 2). Unknown country = false. */
  inTargetCountry?: boolean;
};

export type EventPriorityResult = { priority: EventPriority; reason: EventPriorityReason };
export type EventPriorityReason = "priority_partner" | "accounts_high" | "scale_high" | "partner" | "accounts_medium" | "scale_medium" | "no_segment" | "nothing_found";

export function eventPriority(e: EventPriorityInput, p: EventPriorityParams): EventPriorityResult {
  if (p.requireSegment && e.segments.length === 0) return { priority: "low", reason: "no_segment" };
  const priorityCounts = e.priorityPartners > 0 && (!p.priorityPartnerTargetCountriesOnly || e.inTargetCountry === true);
  if (priorityCounts) return { priority: "high", reason: "priority_partner" };
  if (e.accounts >= p.highAccounts) return { priority: "high", reason: "accounts_high" };
  const att = e.attendees ?? 0;
  if (p.highAttendees && att >= p.highAttendees) return { priority: "high", reason: "scale_high" };
  // v5: outside our target countries a priority partner counts as any other partner.
  if (e.otherPartners > 0 || e.priorityPartners > 0) return { priority: "medium", reason: "partner" };
  if (e.accounts >= p.mediumAccounts) return { priority: "medium", reason: "accounts_medium" };
  if (p.mediumAttendees && att >= p.mediumAttendees) return { priority: "medium", reason: "scale_medium" };
  return { priority: "low", reason: "nothing_found" };
}

export const PRIORITY_RANK: Record<EventPriority, number> = { high: 0, medium: 1, low: 2 };
