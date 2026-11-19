/**
 * Signal priority (rule 9.15, owner decision 6, 10 Nov 2026), pure. SQL twin:
 * the `priority_rule` / `priority` columns of `public.v_signal` (parity test
 * tests/db/s-local-35-36-signals.test.ts). A signal is Priority only when it
 * has been reviewed and one of these fired:
 *  - new_verified_dji_dock  a Verified DJI dock fact that happened within `recentDays` (S-local-77: its stated
 *                           event date, else its first proof page's publish date; never the day it was accepted)
 *  - dock_tender_open       a tender mentioning drones or docks published within `recentDays` (its own publish date)
 *  - dock_tender_closing    …or its deadline is `tenderDays` away or less
 *  - stage_moved_up         the Dock stage moved up to Pilot, Procurement or Deployed (within `recentDays`; S-local-45)
 *  - expansion_at_dji_dock  a plan, tender or pilot for more after the Dock stage went live, at an account with a
 *                           Verified DJI dock fact (the fact happened within `recentDays`; S-local-45, S-local-77)
 *  - contact_joined / contact_left  a Champion or Decision maker joined or left (within `recentDays`)
 *  - waiver_issued / waiver_expiring  a waiver issued within, or expiring within, `waiverDays`
 * Every window ends today: a date after today is never recent (S-local-77). Pending review rows are never
 * Priority. At most `cap` Priority signals show per person.
 * Windows live in `rule_version 'signal_priority'`.
 */
export const SIGNAL_TYPES = ["money", "new_dock", "competitor", "waiver", "check_needed", "stage_moved", "expansion", "people", "event"] as const;
export type SignalType = (typeof SIGNAL_TYPES)[number];

export const SIGNAL_PRIORITY_RULES = [
  "new_verified_dji_dock",
  "dock_tender_open",
  "dock_tender_closing",
  "stage_moved_up",
  "expansion_at_dji_dock",
  "contact_joined",
  "contact_left",
  "waiver_issued",
  "waiver_expiring",
] as const;
export type SignalPriorityRule = (typeof SIGNAL_PRIORITY_RULES)[number];

export type SignalPriorityParams = { recentDays: number; tenderDays: number; waiverDays: number; cap: number };
export const DEFAULT_SIGNAL_PRIORITY_PARAMS: SignalPriorityParams = { recentDays: 30, tenderDays: 30, waiverDays: 90, cap: 10 };

/** The inputs v_signal exposes in `detail` (same names), plus the type and review state. */
export type SignalPriorityInput = {
  type: SignalType;
  reviewed: boolean;
  /** Dock facts. */
  claimType?: string | null;
  confidence?: string | null;
  vendorDji?: boolean | null;
  /** When the fact happened (yyyy-mm-dd): stated event date, else first proof page's publish date; null = undated. */
  gainedAt?: string | null;
  /** Tender notices. */
  lifecycle?: string | null;
  mentionsDrones?: boolean | null;
  /** The notice's own publish date (no first-seen fallback). */
  openedOn?: string | null;
  deadlineAt?: string | null;
  /** Stage moves. */
  stageFrom?: string | null;
  stageTo?: string | null;
  changedAt?: string | null;
  /** Expansion (S-local-45): the account has a Verified DJI dock fact. */
  djiDockVerified?: boolean | null;
  /** Contacts. */
  movement?: "joined" | "left" | null;
  movedOn?: string | null;
  /** Waivers. */
  issuedOn?: string | null;
  expiresOn?: string | null;
};

const DAY_MS = 86_400_000;
const STAGE_RANK: Readonly<Record<string, number>> = { intent: 1, pilot: 2, procurement: 3, deployed: 4, expanded: 5, ended: 6 };
export const stageRank = (s: string | null | undefined): number => (s ? (STAGE_RANK[s] ?? 0) : 0);

/** yyyy-mm-dd of `now` (UTC) shifted by `days`. */
function day(now: Date, days: number): string {
  return new Date(now.getTime() + days * DAY_MS).toISOString().slice(0, 10);
}
const dateOnly = (v: string | null | undefined): string | null => (v ? v.slice(0, 10) : null);
const ms = (v: string | null | undefined): number | null => {
  if (!v) return null;
  const t = Date.parse(v);
  return Number.isFinite(t) ? t : null;
};

/** A yyyy-mm-dd day within [today - days, today]. */
const withinDays = (v: string | null, now: Date, days: number): boolean => v !== null && v >= day(now, -days) && v <= day(now, 0);

export function signalPriority(i: SignalPriorityInput, p: SignalPriorityParams, now: Date): SignalPriorityRule | null {
  if (!i.reviewed) return null;
  const nowMs = now.getTime();
  const recentFrom = nowMs - p.recentDays * DAY_MS;
  switch (i.type) {
    case "new_dock": {
      if (i.claimType === "dock_deployment" && i.confidence === "verified" && i.vendorDji && withinDays(dateOnly(i.gainedAt), now, p.recentDays)) return "new_verified_dji_dock";
      return null;
    }
    case "money": {
      if (!i.mentionsDrones || i.lifecycle === undefined) return null;
      if (i.lifecycle === "open" && withinDays(dateOnly(i.openedOn), now, p.recentDays)) return "dock_tender_open";
      const deadline = ms(i.deadlineAt);
      if ((i.lifecycle === "early" || i.lifecycle === "open") && deadline !== null && deadline >= nowMs && deadline <= nowMs + p.tenderDays * DAY_MS) return "dock_tender_closing";
      return null;
    }
    case "stage_moved": {
      const at = ms(i.changedAt);
      const to = i.stageTo ?? null;
      if (to && ["pilot", "procurement", "deployed"].includes(to) && stageRank(to) > stageRank(i.stageFrom) && at !== null && at >= recentFrom && at <= nowMs) return "stage_moved_up";
      return null;
    }
    case "expansion": {
      if (i.djiDockVerified && withinDays(dateOnly(i.gainedAt), now, p.recentDays)) return "expansion_at_dji_dock";
      return null;
    }
    case "people": {
      if (!withinDays(dateOnly(i.movedOn), now, p.recentDays)) return null;
      return i.movement === "joined" ? "contact_joined" : i.movement === "left" ? "contact_left" : null;
    }
    case "waiver": {
      if (i.claimType) return null; // a waiver fact (not a record) is never Priority
      if (withinDays(dateOnly(i.issuedOn), now, p.waiverDays)) return "waiver_issued";
      const expires = dateOnly(i.expiresOn);
      if (expires !== null && expires >= day(now, 0) && expires <= day(now, p.waiverDays)) return "waiver_expiring";
      return null;
    }
    default:
      return null;
  }
}

/** Rule 9.15: at most `cap` Priority rows show; the rest roll up by type and country. */
export function capPriority<T extends { priority: boolean; type: SignalType; countryCode: string | null }>(
  rows: readonly T[],
  cap: number,
): { shown: T[]; rest: Array<{ type: SignalType; countryCode: string | null; count: number }> } {
  const prio = rows.filter((r) => r.priority);
  const shown = prio.slice(0, Math.max(0, cap));
  const roll = new Map<string, { type: SignalType; countryCode: string | null; count: number }>();
  for (const r of prio.slice(Math.max(0, cap))) {
    const k = `${r.type}|${r.countryCode ?? ""}`;
    const cur = roll.get(k) ?? { type: r.type, countryCode: r.countryCode, count: 0 };
    cur.count += 1;
    roll.set(k, cur);
  }
  return { shown, rest: [...roll.values()].sort((a, b) => b.count - a.count) };
}
