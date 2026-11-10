/**
 * FR-AIC-6 origin filter values (client-safe and server-safe: no "use client",
 * so Server Components can parse `?origin=`). Labels follow ux-audit § 2b
 * "Source: AI / Import / Manual".
 */
export const ORIGIN_FILTERS = ["all", "ai", "import", "manual"] as const;
export type OriginFilterValue = (typeof ORIGIN_FILTERS)[number];

export const ORIGIN_FILTER_WORDS: Record<OriginFilterValue, string> = { all: "All sources", ai: "AI", import: "Import", manual: "Manual" };

export function parseOriginFilter(v: string | string[] | null | undefined): OriginFilterValue {
  const s = Array.isArray(v) ? v[0] : v;
  return (ORIGIN_FILTERS as readonly string[]).includes(s ?? "") ? (s as OriginFilterValue) : "all";
}
