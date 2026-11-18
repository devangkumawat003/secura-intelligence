import type { RssItem } from "./google-news";

/**
 * Older pages of a newsroom feed (trade press, 18 Nov 2026). WordPress feeds hold only the last 10 to 30 items
 * (sUAS News: about one day; DroneLife: about five), so a daily run that misses a day loses stories. A WordPress feed
 * address (path ending in /feed) takes `?paged=N` (checked live 18 Nov 2026 on suasnews.com and dronelife.com); other
 * feeds ignore it (dronexl.co/feed.xml answered the same items), so only /feed addresses are paged. Pure.
 */
export const FEED_MAX_PAGES = 6;

export function nextFeedPageUrl(url: string, page: number): string | null {
  let u: URL;
  try {
    u = new URL(url);
  } catch {
    return null;
  }
  if (page < 2 || !/\/feed\/?$/.test(u.pathname)) return null;
  u.searchParams.set("paged", String(page));
  return u.toString();
}

/**
 * Read one more page while the page just read was full of new items: it added at least one item not seen before and
 * its oldest dated item is still after `since`. A page with no dates is not followed (nothing says it is short).
 */
export function needsOlderPage(page: readonly RssItem[], addedNew: number, since: Date): boolean {
  if (page.length === 0 || addedNew === 0) return false;
  const dated = page.map((it) => (it.publishedAt ? new Date(it.publishedAt).getTime() : NaN)).filter((t) => !Number.isNaN(t));
  if (dated.length === 0) return false;
  return Math.min(...dated) > since.getTime();
}
