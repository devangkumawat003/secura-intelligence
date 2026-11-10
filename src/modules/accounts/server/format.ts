/**
 * Display formatting done on the server, in UTC, so server and client render
 * the same strings (no hydration mismatch, no time-zone drift).
 */

const DAY = new Intl.DateTimeFormat("en-GB", { timeZone: "UTC", day: "numeric", month: "short", year: "numeric" });
const MONTH = new Intl.DateTimeFormat("en-GB", { timeZone: "UTC", month: "short", year: "numeric" });
const YEAR = new Intl.DateTimeFormat("en-GB", { timeZone: "UTC", year: "numeric" });
const REGION = new Intl.DisplayNames(["en"], { type: "region" });

function toDate(value: string): Date | null {
  const d = new Date(value.length === 10 ? `${value}T00:00:00Z` : value);
  return Number.isNaN(d.getTime()) ? null : d;
}

/** "14 May 2026"; precision "month" → "May 2026", "year" → "2026". */
export function formatDate(value: string | null, precision: "day" | "month" | "year" | null = "day"): string | null {
  if (!value) return null;
  const d = toDate(value);
  if (!d) return null;
  if (precision === "year") return YEAR.format(d);
  if (precision === "month") return MONTH.format(d);
  return DAY.format(d);
}

/** "today", "3d ago", "5mo ago", "2y ago". */
export function formatAgo(value: string | null, now: Date): string | null {
  if (!value) return null;
  const d = toDate(value);
  if (!d) return null;
  const days = Math.max(0, Math.floor((now.getTime() - d.getTime()) / 86_400_000));
  if (days === 0) return "today";
  if (days < 60) return `${days}d ago`;
  if (days < 730) return `${Math.floor(days / 30.44)}mo ago`;
  return `${Math.floor(days / 365.25)}y ago`;
}

/** ISO 3166 alpha-2 → English name ("PT" → "Portugal"). */
export function countryName(code: string | null): string | null {
  if (!code) return null;
  try {
    return REGION.of(code) ?? code;
  } catch {
    return code;
  }
}
