/**
 * The order a feed's searches run in (remediation plan Phase 4 item 2, S-local-73). The radar runs only the first N of
 * an account's searches (`rule_version 'radar'` › `queryLimit`: Tier 3 six, not scored three), so the order decides
 * which searches run at all. It was creation time: `set_feed_queries` retires a changed template row and inserts the
 * new one at the end, so after the 18 Nov 2026 plural change the template's first search ("name" × drone × dock, now
 * with plurals) went last and stopped running for Tier 3 and unscored accounts. Now each row carries `position`, its
 * place in the template (or the person's list) the last time the list was written; rows without one (written before
 * S-local-73) come after, in creation order. Pure; table-tested.
 */
export type OrderedQuery = { position: number | null; created_at: string; id: string };

export function orderFeedQueries<T extends OrderedQuery>(rows: readonly T[]): T[] {
  return [...rows].sort((a, b) => {
    if (a.position !== b.position) {
      if (a.position === null) return 1;
      if (b.position === null) return -1;
      return a.position - b.position;
    }
    return a.created_at.localeCompare(b.created_at) || a.id.localeCompare(b.id);
  });
}

/** The searches a run uses: in order, the first `max` (null = all). */
export const runQueries = <T extends OrderedQuery>(rows: readonly T[], max: number | null | undefined): T[] => {
  const ordered = orderFeedQueries(rows);
  return max ? ordered.slice(0, max) : ordered;
};
