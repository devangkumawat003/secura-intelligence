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
