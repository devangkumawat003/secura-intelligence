/**
 * Health rules (design › Health checks). Pure.
 * - isSuddenDrop: a run that brought under 30% of the feed's own recent median
 *   alerts even when it "succeeded" (a feed that quietly returns nothing).
 * - yieldFlag: four runs in a row under the yield threshold (PROPOSED 5%) →
 *   flagged for switch-off (FR-SRC-11).
 */
export const SUDDEN_DROP_RATIO = 0.3;
export const YIELD_THRESHOLD = 0.05;
export const YIELD_RUNS = 4;

export function median(values: number[]): number | null {
  if (values.length === 0) return null;
  const s = [...values].sort((a, b) => a - b);
  const mid = Math.floor(s.length / 2);
  return s.length % 2 ? (s[mid] ?? 0) : ((s[mid - 1] ?? 0) + (s[mid] ?? 0)) / 2;
}

/** `history` = pages per run of the last successful runs (at least 3 to judge). */
export function isSuddenDrop(current: number, history: number[]): { drop: boolean; median: number | null } {
  const m = median(history);
  if (m === null || history.length < 3 || m < 3) return { drop: false, median: m };
  return { drop: current < m * SUDDEN_DROP_RATIO, median: m };
}

/** `runs` = { pages, withFacts } per run, newest first. */
export function yieldFlag(runs: { pages: number; withFacts: number }[]): boolean {
  const recent = runs.slice(0, YIELD_RUNS).filter((r) => r.pages > 0);
  if (recent.length < YIELD_RUNS) return false;
  return recent.every((r) => r.withFacts / r.pages < YIELD_THRESHOLD);
}
