/**
 * Display formatting for the claim page and signal queue, done on the server
 * in UTC so server and client render the same text (no hydration drift).
 */

const DAY = new Intl.DateTimeFormat("en-GB", { timeZone: "UTC", day: "numeric", month: "short", year: "numeric" });
const MONTH = new Intl.DateTimeFormat("en-GB", { timeZone: "UTC", month: "short", year: "numeric" });
const YEAR = new Intl.DateTimeFormat("en-GB", { timeZone: "UTC", year: "numeric" });

export function toDate(value: string): Date | null {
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
