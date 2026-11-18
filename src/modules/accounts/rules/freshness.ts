import { z } from "zod";

/**
 * Rule 9.5 freshness bands (owner decision 5, 10 Nov 2026, V7): the age of
 * the newest accepted fact, measured from its known date (S-local-12: the
 * stated date, else the seen date). Fresh under `freshMonths`, Ageing up to
 * `staleMonths`, Stale over it. Cut-offs live in `rule_version 'freshness'`.
 * Pure: no I/O.
 */
export const FRESHNESS_BANDS = ["fresh", "ageing", "stale"] as const;
export type FreshnessBand = (typeof FRESHNESS_BANDS)[number];

export const FRESHNESS_WORDS: Record<FreshnessBand, string> = { fresh: "Fresh", ageing: "Ageing", stale: "Stale" };

export const freshnessParamsSchema = z
  .object({ freshMonths: z.number().int().positive(), staleMonths: z.number().int().positive() })
  .refine((p) => p.staleMonths >= p.freshMonths, "staleMonths must be at least freshMonths");
export type FreshnessParams = z.infer<typeof freshnessParamsSchema>;
export const DEFAULT_FRESHNESS_PARAMS: FreshnessParams = { freshMonths: 6, staleMonths: 12 };

/** `iso` (yyyy-mm-dd or a timestamp) plus `months` calendar months, as a UTC date. */
function addMonths(iso: string, months: number): Date | null {
  const d = new Date(iso.length === 10 ? `${iso}T00:00:00Z` : iso);
  if (Number.isNaN(d.getTime())) return null;
  const out = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth() + months, d.getUTCDate()));
  // 31 Aug + 6 months has no 31 Feb: clamp to the month's last day.
  if (out.getUTCDate() !== d.getUTCDate()) out.setUTCDate(0);
  return out;
}

/**
 * The band for the newest known date; null when no fact is dated (nothing to
 * age). A date in the future counts as Fresh.
 */
export function freshnessBand(newestKnownDate: string | null | undefined, now: Date, params: FreshnessParams = DEFAULT_FRESHNESS_PARAMS): FreshnessBand | null {
  if (!newestKnownDate) return null;
  const freshUntil = addMonths(newestKnownDate, params.freshMonths);
  const staleAfter = addMonths(newestKnownDate, params.staleMonths);
  if (!freshUntil || !staleAfter) return null;
  // Compare whole days (UTC): the band changes at midnight, not at the hour the fact was saved.
  const today = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  if (today < freshUntil) return "fresh";
  if (today <= staleAfter) return "ageing";
  return "stale";
}

/** The newest of a list of known dates (ISO strings compare as text). */
export function newestDate(dates: ReadonlyArray<string | null | undefined>): string | null {
  let best: string | null = null;
  for (const d of dates) if (d && (best === null || d.slice(0, 10) > best.slice(0, 10))) best = d;
  return best ? best.slice(0, 10) : null;
}
