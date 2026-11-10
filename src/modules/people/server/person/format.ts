/**
 * Pure display helpers for the person page. Dates are formatted in UTC so the
 * server and the browser render the same strings. No I/O, unit-tested.
 */
import { isWithinMonths } from "@/shared/time";

const DAY = new Intl.DateTimeFormat("en-GB", { timeZone: "UTC", day: "numeric", month: "short", year: "numeric" });
const MONTH = new Intl.DateTimeFormat("en-GB", { timeZone: "UTC", month: "short", year: "numeric" });
const YEAR = new Intl.DateTimeFormat("en-GB", { timeZone: "UTC", year: "numeric" });
const REGION = new Intl.DisplayNames(["en"], { type: "region" });

function toDate(value: string): Date | null {
  const d = new Date(value.length === 10 ? `${value}T00:00:00Z` : value);
  return Number.isNaN(d.getTime()) ? null : d;
}

/** "14 May 2026"; precision "month" → "May 2026", "year" → "2026". Null when unknown. */
export function formatDate(value: string | null, precision: "day" | "month" | "year" | null = "day"): string | null {
  if (!value) return null;
  const d = toDate(value);
  if (!d) return null;
  if (precision === "year") return YEAR.format(d);
  if (precision === "month") return MONTH.format(d);
  return DAY.format(d);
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

/** How fresh "still in this job" is: never checked, checked within the limit, or too old. */
export type JobCheck = "never" | "fresh" | "old";

/** Months after which a job check is too old (same default as the brief readiness check). */
export const JOB_CHECK_MONTHS = 12;

export function jobCheck(lastVerifiedAt: string | null, now: Date, months = JOB_CHECK_MONTHS): JobCheck {
  if (!lastVerifiedAt) return "never";
  const d = toDate(lastVerifiedAt);
  if (!d) return "never";
  return isWithinMonths(d, now, months) ? "fresh" : "old";
}

/** The plain warning shown next to a job that needs checking again, or null when fine. */
export function jobCheckWarning(check: JobCheck, months = JOB_CHECK_MONTHS): string | null {
  if (check === "never") return "Nobody has checked that they still do this job.";
  if (check === "old") return `Last checked more than ${months} months ago. Check that they still do this job before writing to them.`;
  return null;
}

/** "Mar 2021 – now", "Mar 2021 – Jun 2024", "Until Jun 2024", "Dates not known". */
export function jobPeriod(start: string | null, end: string | null): string {
  const s = formatDate(start, "month");
  const e = formatDate(end, "month");
  if (s && e) return `${s} – ${e}`;
  if (s) return `${s} – now`;
  if (e) return `Until ${e}`;
  return "Dates not known";
}

type Sortable = { endDate: string | null; startDate: string | null };

/** Jobs newest first: current jobs first (latest start first), then ended jobs by end date. */
export function sortJobs<T extends Sortable>(jobs: readonly T[]): T[] {
  return [...jobs].sort((a, b) => {
    const aCurrent = a.endDate === null;
    const bCurrent = b.endDate === null;
    if (aCurrent !== bCurrent) return aCurrent ? -1 : 1;
    const aKey = (aCurrent ? a.startDate : a.endDate) ?? "";
    const bKey = (bCurrent ? b.startDate : b.endDate) ?? "";
    return bKey.localeCompare(aKey);
  });
}
