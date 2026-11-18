/**
 * The date on a news search result (Firecrawl news, 12 Nov 2026): "3 days ago", "1 hour ago", "2 weeks ago",
 * "Nov 9, 2026", "9 Nov 2026" or an ISO date. Returns an ISO timestamp, or null when the words are not a date.
 * Used only to decide what is new since the last run; the saved page keeps its own publish date. Pure; tested.
 */
const UNIT_MS: Record<string, number> = {
  second: 1_000,
  minute: 60_000,
  min: 60_000,
  hour: 3_600_000,
  day: 86_400_000,
  week: 7 * 86_400_000,
  month: 30 * 86_400_000,
  year: 365 * 86_400_000,
};

export function newsDate(text: string | null | undefined, now: Date): string | null {
  const t = text?.trim().toLowerCase();
  if (!t) return null;
  if (t === "yesterday") return new Date(now.getTime() - UNIT_MS.day!).toISOString();
  if (t === "today" || t === "just now") return now.toISOString();
  const rel = /^(\d+|an?|one)\s+(second|minute|min|hour|day|week|month|year)s?\s+ago$/.exec(t);
  if (rel) {
    const n = /^\d+$/.test(rel[1]!) ? Number(rel[1]) : 1;
    return new Date(now.getTime() - n * (UNIT_MS[rel[2]!] ?? 0)).toISOString();
  }
  const raw = text!.trim();
  // An ISO date is UTC already; a written day ("Nov 9, 2026") is read as that day in UTC, never the machine's zone.
  const d = /^\d{4}-\d{2}-\d{2}/.test(raw) ? new Date(raw) : new Date(`${raw} 00:00:00 UTC`);
  return Number.isNaN(d.getTime()) ? null : d.toISOString();
}
