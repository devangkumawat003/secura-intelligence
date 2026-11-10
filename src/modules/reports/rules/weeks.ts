/**
 * Weekly buckets for the reports (PRD 15.2), pure. Weeks start on Monday (ISO),
 * in UTC; `weeksBack` complete-or-current weeks, newest first.
 */
export function weekStart(d: Date): string {
  const t = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
  const dow = (t.getUTCDay() + 6) % 7; // Monday = 0
  t.setUTCDate(t.getUTCDate() - dow);
  return t.toISOString().slice(0, 10);
}

export function lastWeeks(now: Date, weeksBack: number): string[] {
  const first = new Date(`${weekStart(now)}T00:00:00Z`);
  return Array.from({ length: weeksBack }, (_, i) => new Date(first.getTime() - i * 7 * 86_400_000).toISOString().slice(0, 10));
}

/** Count ISO timestamps per week start; weeks outside `weeks` are ignored. */
export function countByWeek(stamps: readonly (string | null)[], weeks: readonly string[]): Record<string, number> {
  const out: Record<string, number> = Object.fromEntries(weeks.map((w) => [w, 0]));
  for (const s of stamps) {
    if (!s) continue;
    const t = Date.parse(s);
    if (!Number.isFinite(t)) continue;
    const w = weekStart(new Date(t));
    if (w in out) out[w] = (out[w] ?? 0) + 1;
  }
  return out;
}
