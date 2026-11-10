import { CLOSING_SOON_DAYS, type TenderLane, type TenderLifecycle } from "./vocab";

/**
 * Which lane a tender sits in (ported from Dock Radar's laneOf / dayDiff).
 * Calendar days are compared in UTC, so a date-only deadline and a full
 * timestamp agree. An open tender with no deadline stays Open; a passed
 * deadline with no award seen is Closed.
 */
export function dayDiff(deadlineIso: string, now: Date): number {
  const d = new Date(deadlineIso);
  if (Number.isNaN(d.getTime())) return Number.NaN;
  const a = Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate());
  const b = Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate());
  return Math.round((a - b) / 86_400_000);
}

export function laneOf(t: { lifecycle: TenderLifecycle | null; deadlineAt: string | null }, now: Date): TenderLane {
  if (t.lifecycle === "awarded" || t.lifecycle === "cancelled" || t.lifecycle === "early" || t.lifecycle === "closed") return t.lifecycle;
  if (!t.deadlineAt) return "open";
  const days = dayDiff(t.deadlineAt, now);
  if (Number.isNaN(days)) return "open";
  if (days < 0) return "closed";
  return days <= CLOSING_SOON_DAYS ? "closing_soon" : "open";
}

/** Days left for an open tender, or null when it has no deadline or is not open. */
export function daysLeft(t: { lifecycle: TenderLifecycle | null; deadlineAt: string | null }, now: Date): number | null {
  const lane = laneOf(t, now);
  if ((lane !== "open" && lane !== "closing_soon") || !t.deadlineAt) return null;
  const d = dayDiff(t.deadlineAt, now);
  return Number.isNaN(d) ? null : d;
}

/** The board's columns, left to right (Dock Radar Tender Radar pattern; owner, 2 Nov 2026). */
export const BOARD_COLUMNS: readonly TenderLane[] = ["early", "closing_soon", "open", "closed", "awarded", "cancelled"];

type Sortable = { lane: TenderLane; deadlineAt: string | null; publishedOn: string | null; awardedOn: string | null; firstSeenAt: string };

const time = (iso: string | null): number | null => {
  if (!iso) return null;
  const t = new Date(iso).getTime();
  return Number.isNaN(t) ? null : t;
};

/**
 * Order inside one column: Act now and Open by soonest closing date (none
 * stated last); Awarded by newest award; the rest by newest published. Ties:
 * newest first seen. Pure; returns a new array.
 */
export function sortForColumn<T extends Sortable>(lane: TenderLane, rows: readonly T[]): T[] {
  const newest = (a: T, b: T) => (time(b.awardedOn ?? b.publishedOn) ?? 0) - (time(a.awardedOn ?? a.publishedOn) ?? 0) || (time(b.firstSeenAt) ?? 0) - (time(a.firstSeenAt) ?? 0);
  if (lane === "closing_soon" || lane === "open") {
    return [...rows].sort((a, b) => {
      const da = time(a.deadlineAt);
      const db = time(b.deadlineAt);
      if (da !== null && db !== null && da !== db) return da - db;
      if (da === null && db !== null) return 1;
      if (db === null && da !== null) return -1;
      return newest(a, b);
    });
  }
  if (lane === "awarded") return [...rows].sort((a, b) => (time(b.awardedOn) ?? time(b.publishedOn) ?? 0) - (time(a.awardedOn) ?? time(a.publishedOn) ?? 0) || newest(a, b));
  return [...rows].sort((a, b) => (time(b.publishedOn) ?? 0) - (time(a.publishedOn) ?? 0) || newest(a, b));
}
