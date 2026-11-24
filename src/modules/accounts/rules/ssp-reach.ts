/**
 * Owner (24 Nov 2026): once an SSP account is Qualified it gets a reach tag saying how we reach out.
 *   L1 · the company has drones itself (research shows DJI, a dock or a drone): reach out directly.
 *   L2 · no drones of its own, but a same-country SSP competitor has drones: reach out through that angle.
 *   L3 · neither: how to reach out is still to be decided.
 * Derived from the research record (never a fact, never stored). Only Qualified accounts get a tag.
 */

export const REACH_TIERS = ["L1", "L2", "L3"] as const;
export type ReachTier = (typeof REACH_TIERS)[number];

/** Research evidence levels that mean the company itself runs drones. "mention" and "none" do not. */
const OWN_DRONE_EVIDENCE = new Set(["dji", "dock", "drone"]);
/** Research evidence levels a competitor must show to count (same levels). */
const COMPETITOR_DRONE_EVIDENCE = OWN_DRONE_EVIDENCE;

export type ReachRow = { id: string; parentId: string | null; countryCode: string | null; evidence: string; status: string | null };

/** The top-level company of a row (its group), following parents; cycle-safe. */
function groupRoot(row: ReachRow, byId: Map<string, ReachRow>): string {
  let cur = row;
  const seen = new Set<string>();
  while (cur.parentId && byId.has(cur.parentId) && !seen.has(cur.id)) {
    seen.add(cur.id);
    cur = byId.get(cur.parentId)!; // safe: checked by has() above
  }
  return cur.id;
}

/** Same-country SSP companies with drones that are not in the account's own group. */
export function competitorsWithDrones(row: ReachRow, rows: ReachRow[]): number {
  if (!row.countryCode) return 0;
  const byId = new Map(rows.map((r) => [r.id, r]));
  const own = groupRoot(row, byId);
  return rows.filter(
    (r) => r.countryCode === row.countryCode && COMPETITOR_DRONE_EVIDENCE.has(r.evidence) && groupRoot(r, byId) !== own,
  ).length;
}

/** The reach tag for one account, or null when it is not Qualified. */
export function reachTierOf(row: ReachRow, rows: ReachRow[]): ReachTier | null {
  if (row.status !== "qualified") return null;
  if (OWN_DRONE_EVIDENCE.has(row.evidence)) return "L1";
  return competitorsWithDrones(row, rows) > 0 ? "L2" : "L3";
}
