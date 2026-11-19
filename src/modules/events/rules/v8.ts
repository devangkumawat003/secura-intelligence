/**
 * Events redesign rules (boards V10_Events*, S-local-60): pure, no I/O.
 * Month grid (weeks start Monday), calendar bar lanes, edition ordinals and the call-for-speakers state.
 */
import { EVENT_SEGMENTS, type EventSegment } from "./vocab";

type Dated = { id: string; seriesId: string; startDate: string | null; year: number | null };

/** 1-based position of each edition inside its series, oldest first (undated editions by year, then last). */
export function editionOrdinals(editions: Dated[]): Map<string, number> {
  const key = (e: Dated) => e.startDate ?? (e.year ? `${e.year}-12-31` : "9999-12-31");
  const bySeries = new Map<string, Dated[]>();
  for (const e of editions) bySeries.set(e.seriesId, [...(bySeries.get(e.seriesId) ?? []), e]);
  const out = new Map<string, number>();
  for (const list of bySeries.values()) {
    [...list].sort((a, b) => key(a).localeCompare(key(b)) || a.id.localeCompare(b.id)).forEach((e, i) => out.set(e.id, i + 1));
  }
  return out;
}

const iso = (d: Date) => d.toISOString().slice(0, 10);
const utc = (y: number, m: number, d: number) => new Date(Date.UTC(y, m - 1, d));

/** The weeks shown for a month (Monday first), each 7 ISO days; 4 to 6 weeks. */
export function monthGridWeeks(year: number, month: number): string[][] {
  const first = utc(year, month, 1);
  const offset = (first.getUTCDay() + 6) % 7; // Monday = 0
  const start = utc(year, month, 1 - offset);
  const last = utc(year, month + 1, 0);
  const weeks: string[][] = [];
  for (let cur = start; cur <= last; ) {
    const week: string[] = [];
    for (let i = 0; i < 7; i++) {
      week.push(iso(cur));
      cur = new Date(cur.getTime() + 86_400_000);
    }
    weeks.push(week);
  }
  return weeks;
}

/** True when [start, end] touches [first, last] (ISO days). An event without an end is one day. */
export function overlapsMonth(start: string, end: string | null, first: string, last: string): boolean {
  return start <= last && (end ?? start) >= first;
}

export type BarPlacement = { id: string; col: number; span: number; lane: number; continuesBefore: boolean; continuesAfter: boolean };

/**
 * Place bars in one week row: column 1–7, span in days, and the first free lane (Google Calendar style).
 * Bars are taken in the given order (soonest first, then longer first is the caller's choice).
 */
export function placeWeek<T extends { id: string; start: string; end: string }>(week: string[], bars: T[]): { placed: BarPlacement[]; lanes: number } {
  const first = week[0] ?? "";
  const last = week[week.length - 1] ?? "";
  const laneEnds: number[] = [];
  const placed: BarPlacement[] = [];
  for (const b of bars) {
    if (b.start > last || b.end < first) continue;
    const from = b.start < first ? 0 : week.indexOf(b.start);
    const to = b.end > last ? week.length - 1 : week.indexOf(b.end);
    if (from < 0 || to < 0) continue;
    let lane = laneEnds.findIndex((end) => end < from);
    if (lane === -1) {
      laneEnds.push(to);
      lane = laneEnds.length - 1;
    } else laneEnds[lane] = to;
    placed.push({ id: b.id, col: from + 1, span: to - from + 1, lane, continuesBefore: b.start < first, continuesAfter: b.end > last });
  }
  return { placed, lanes: laneEnds.length };
}

/** Whole days from `today` to `day` (negative when past). */
export function daysUntil(day: string, today: string): number {
  return Math.round((Date.parse(`${day}T00:00:00Z`) - Date.parse(`${today}T00:00:00Z`)) / 86_400_000);
}

export type CfsState = "open" | "open_no_date" | "closed" | "not_found";
/** Call for speakers: open until its closing day (inclusive), closed after; a page without a day is open. */
export function cfsState(deadline: string | null, url: string | null, today: string): CfsState {
  if (deadline) return deadline >= today ? "open" : "closed";
  return url ? "open_no_date" : "not_found";
}

/** `?month=2026-10` → [2026, 10]; anything else → the given fallback. */
export function parseMonth(v: string | null | undefined, fallback: [number, number]): [number, number] {
  const m = /^(\d{4})-(\d{2})$/.exec(v ?? "");
  if (!m) return fallback;
  const y = Number(m[1]);
  const mo = Number(m[2]);
  return y >= 1990 && y <= 2100 && mo >= 1 && mo <= 12 ? [y, mo] : fallback;
}

/** Step a month by n (±). */
export function addMonths(year: number, month: number, n: number): [number, number] {
  const idx = year * 12 + (month - 1) + n;
  return [Math.floor(idx / 12), (idx % 12) + 1];
}

/** `?seg=` → a segment, else null (All). */
export function parseSegment(v: string | null | undefined): EventSegment | null {
  return (EVENT_SEGMENTS as readonly string[]).includes(v ?? "") ? (v as EventSegment) : null;
}

/** Bar colour key: both segments, one, or not set. */
export function segmentKey(segments: readonly EventSegment[]): "both" | EventSegment | "none" {
  if (segments.includes("dfr") && segments.includes("ssp")) return "both";
  return segments[0] ?? "none";
}

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
const parts = (d: string) => ({ y: d.slice(0, 4), m: MONTHS[Number(d.slice(5, 7)) - 1] ?? "", d: String(Number(d.slice(8, 10))) });
/** "25–26 Nov 2026", "30 Sep – 1 Oct 2026", "30 Dec 2026 – 2 Jan 2027", or one day. */
export function dateRange(start: string, end: string | null): string {
  const a = parts(start);
  if (!end || end === start) return `${a.d} ${a.m} ${a.y}`;
  const b = parts(end);
  if (a.y !== b.y) return `${a.d} ${a.m} ${a.y} – ${b.d} ${b.m} ${b.y}`;
  if (a.m !== b.m) return `${a.d} ${a.m} – ${b.d} ${b.m} ${b.y}`;
  return `${a.d}–${b.d} ${a.m} ${a.y}`;
}

const MONTH_NAMES = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];
/** "November 2026" from "2026-11-…". */
export const monthTitle = (iso: string): string => `${MONTH_NAMES[Number(iso.slice(5, 7)) - 1] ?? ""} ${iso.slice(0, 4)}`;
export const MONTH_SHORT = MONTHS;

/* ---------- Accounts attending (S-local-62) ---------- */

export type AccountFlags = { tier: number | null; isCustomer: boolean; hasOpenDeal: boolean; isMql: boolean; hasChampion: boolean };
export const ACCOUNT_FILTERS = ["all", "customers", "open_deals", "mqls"] as const;
export type AccountFilter = (typeof ACCOUNT_FILTERS)[number];

/** `?accounts=` → a filter; anything else is All. */
export function parseAccountFilter(v: unknown): AccountFilter {
  return typeof v === "string" && (ACCOUNT_FILTERS as readonly string[]).includes(v) ? (v as AccountFilter) : "all";
}
export function keepAccount(f: AccountFilter, r: AccountFlags): boolean {
  return f === "all" || (f === "customers" && r.isCustomer) || (f === "open_deals" && r.hasOpenDeal) || (f === "mqls" && r.isMql);
}
/** Sort order: customers, open deals, MQLs, accounts with a Champion, Tier 1–2, the rest. */
export function accountRank(r: AccountFlags): number {
  return r.isCustomer ? 0 : r.hasOpenDeal ? 1 : r.isMql ? 2 : r.hasChampion ? 3 : r.tier === 1 || r.tier === 2 ? 4 : 5;
}
