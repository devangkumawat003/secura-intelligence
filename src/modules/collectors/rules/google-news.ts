/**
 * Google News RSS (lane 2): the address for one query × language × country,
 * and the feed's items. Links in the feed are Google redirect addresses; the
 * server resolves them to the publisher before saving. Pure (no I/O).
 */
export type RssItem = { title: string; link: string; publishedAt: string | null; sourceName: string | null; sourceUrl: string | null };

export function googleNewsRssUrl(query: string, language: string, country: string | null): string {
  const hl = language.toLowerCase();
  const gl = (country ?? "US").toUpperCase();
  const params = new URLSearchParams({ q: query, hl, gl, ceid: `${gl}:${hl}` });
  return `https://news.google.com/rss/search?${params.toString()}`;
}

export const isGoogleNewsLink = (url: string) => /^https:\/\/news\.google\.com\/rss\/articles\//.test(url);

const decodeEntities = (s: string) =>
  s
    .replace(/<!\[CDATA\[([\s\S]*?)\]\]>/g, "$1")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;|&apos;/g, "'")
    .replace(/&nbsp;/g, " ")
    .replace(/&amp;/g, "&")
    .trim();

const tag = (xml: string, name: string): string | null => {
  const m = new RegExp(`<${name}(?:\\s[^>]*)?>([\\s\\S]*?)</${name}>`, "i").exec(xml);
  return m ? decodeEntities(m[1] ?? "") : null;
};

/** Is this answer an RSS or Atom document at all (an empty feed is; a consent or error page is not)? */
export const isNewsFeedText = (text: string) => /<(?:rss|feed|channel|rdf:RDF)(?:\s|>)/i.test(text.slice(0, 5000));

/** Parses RSS 2.0 (Google News and most newsroom feeds) and Atom into items. */
export function parseFeedItems(xml: string): RssItem[] {
  const items: RssItem[] = [];
  const rss = xml.match(/<item(?:\s[^>]*)?>[\s\S]*?<\/item>/gi) ?? [];
  for (const it of rss) {
    const link = tag(it, "link") ?? /<link[^>]*href="([^"]+)"/i.exec(it)?.[1] ?? null;
    const title = tag(it, "title");
    if (!link || !title) continue;
    const src = /<source(?:\s+url="([^"]*)")?[^>]*>([\s\S]*?)<\/source>/i.exec(it);
    items.push({ title: stripSourceSuffix(title, src?.[2] ? decodeEntities(src[2]) : null), link: link.trim(), publishedAt: toIso(tag(it, "pubDate") ?? tag(it, "dc:date")), sourceName: src?.[2] ? decodeEntities(src[2]) : null, sourceUrl: src?.[1] ?? null });
  }
  if (items.length === 0) {
    const atom = xml.match(/<entry(?:\s[^>]*)?>[\s\S]*?<\/entry>/gi) ?? [];
    for (const it of atom) {
      const link = /<link[^>]*rel="alternate"[^>]*href="([^"]+)"/i.exec(it)?.[1] ?? /<link[^>]*href="([^"]+)"/i.exec(it)?.[1] ?? null;
      const title = tag(it, "title");
      if (!link || !title) continue;
      items.push({ title, link: decodeEntities(link), publishedAt: toIso(tag(it, "published") ?? tag(it, "updated")), sourceName: null, sourceUrl: null });
    }
  }
  return items;
}

/** Google News titles end with " - Publisher"; drop it when it names the source. */
function stripSourceSuffix(title: string, source: string | null): string {
  if (!source) return title;
  const suffix = ` - ${source}`;
  return title.endsWith(suffix) ? title.slice(0, -suffix.length).trim() : title;
}

function toIso(s: string | null): string | null {
  if (!s) return null;
  const d = new Date(s);
  return Number.isNaN(d.getTime()) ? null : d.toISOString();
}

/**
 * Which news items a run opens (owner decision 20, the radar): decoding a Google News link costs two Google calls,
 * so a search's 100 results took most of an hour at the polite pace even when every page was saved already.
 * Only items published since the last run (two days of overlap; first run: `firstRunDays` back), newest first, at
 * most `max`. An item with no date is kept only on a first run.
 */
export function newsItemsToOpen(items: RssItem[], opts: { lastRunAt: string | null; now: Date; max: number; firstRunDays: number }): RssItem[] {
  const since = opts.lastRunAt ? new Date(opts.lastRunAt).getTime() - 2 * 86_400_000 : opts.now.getTime() - opts.firstRunDays * 86_400_000;
  return items
    .filter((it) => (it.publishedAt ? new Date(it.publishedAt).getTime() >= since : !opts.lastRunAt))
    .sort((a, b) => (b.publishedAt ?? "").localeCompare(a.publishedAt ?? ""))
    .slice(0, opts.max);
}

/**
 * Google News RSS returns at most 100 items per search, relevance first over all time, so a broad search loses new
 * stories once it is capped. Measured 18 Nov 2026 (en-GB, `police (drone OR drones OR UAV)`): the capped search held
 * 66 items from the last three days; the same search with `after:` returned 77, 12 of them not in the capped list.
 * So a capped search is asked again for the run's own window only (`after:` the since day), and when that is capped
 * too, as day slices (`after:` / `before:`, the way Dock Radar's scout splits; at most `maxSlices`, wider slices when
 * the window is longer). A search under the cap loses nothing and costs no extra call.
 */
export const NEWS_RESULT_CAP = 100;
/** A search returning this many items is treated as capped (Google sometimes stops a few short of 100). */
export const NEWS_SPLIT_AT = 95;
export const NEWS_MAX_SLICES = 7;

export const isNewsCapped = (count: number) => count >= NEWS_SPLIT_AT;

/** The day a news run reads from: the last run less two days of overlap, else `firstRunDays` back. */
export function newsSince(lastRunAt: string | null, now: Date, firstRunDays: number): Date {
  return lastRunAt ? new Date(new Date(lastRunAt).getTime() - 2 * 86_400_000) : new Date(now.getTime() - firstRunDays * 86_400_000);
}

const isoDay = (d: Date) => d.toISOString().slice(0, 10);
/** A search without any date operator we add (after:, before:, when:). */
const withoutDates = (q: string) => q.replace(/\s*\b(?:after|before):\S+/g, "").replace(/\s*\bwhen:\d+[dhmy]\b/g, "").trim();

/**
 * The searches that replace a capped one. `slices` 1 = the whole window (`q after:<since>`); more = consecutive slices
 * from `since` to today, each `after:<start> before:<end>` except the last, which is open-ended (today's stories).
 */
export function newsWindowQueries(query: string, since: Date, now: Date, slices: number): string[] {
  const base = withoutDates(query);
  const start = new Date(`${isoDay(since)}T00:00:00Z`);
  const days = Math.max(1, Math.ceil((now.getTime() - start.getTime()) / 86_400_000));
  const n = Math.max(1, Math.min(slices, days, NEWS_MAX_SLICES));
  if (n === 1) return [`${base} after:${isoDay(start)}`];
  const width = Math.ceil(days / n);
  const out: string[] = [];
  for (let i = 0; i < n; i++) {
    const from = new Date(start.getTime() + i * width * 86_400_000);
    if (from.getTime() > now.getTime()) break;
    const to = new Date(from.getTime() + width * 86_400_000);
    out.push(i === n - 1 || to.getTime() > now.getTime() ? `${base} after:${isoDay(from)}` : `${base} after:${isoDay(from)} before:${isoDay(to)}`);
  }
  return out;
}

/** Items from several searches, each story once (same Google link, or the same title from the same publisher). */
export function mergeNewsItems(lists: readonly RssItem[][]): RssItem[] {
  const seen = new Set<string>();
  const out: RssItem[] = [];
  for (const list of lists)
    for (const it of list) {
      const titleKey = `${(it.sourceName ?? "").toLowerCase()}|${it.title.toLowerCase().replace(/\W+/g, " ").trim()}`;
      if (seen.has(it.link) || seen.has(titleKey)) continue;
      seen.add(it.link);
      seen.add(titleKey);
      out.push(it);
    }
  return out;
}
