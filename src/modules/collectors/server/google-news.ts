import "server-only";
import { googleNewsRssUrl, isGoogleNewsLink, parseFeedItems, type RssItem } from "../rules/google-news";
import { fetchText, sleep } from "./db";

/**
 * Lane 2 tool: news_search(query, language, country) → links. Google News RSS
 * returns opaque redirect addresses; `resolveGoogleNewsLink` turns one into
 * the publisher's URL the way the open decoders do (the article page carries
 * a signature; one short POST returns the real address). Paced: Google rate-
 * limits bursts, and a 429 is a restriction for the back-off rule.
 */
export class IndexError extends Error {
  constructor(
    readonly status: number,
    message: string,
  ) {
    super(message);
  }
}

export async function newsSearch(query: string, language: string, country: string | null): Promise<RssItem[]> {
  const url = googleNewsRssUrl(query, language, country);
  const res = await fetchText(url, { headers: { accept: "application/rss+xml, application/xml;q=0.9, */*;q=0.5" } });
  if (res.status === 429) throw new IndexError(429, "Google News answered 429 too many requests");
  if (res.status >= 400) throw new IndexError(res.status, `Google News answered HTTP ${res.status}`);
  return parseFeedItems(res.text);
}

const BATCH_URL = "https://news.google.com/_/DotsSplashUi/data/batchexecute";

/** The publisher's URL behind a Google News link, or null when it cannot be decoded (the link is then skipped and counted). */
export async function resolveGoogleNewsLink(link: string): Promise<string | null> {
  if (!isGoogleNewsLink(link)) return link;
  const id = new URL(link).pathname.split("/").pop();
  if (!id) return null;
  const page = await fetchText(`https://news.google.com/rss/articles/${id}`);
  if (page.status === 429) throw new IndexError(429, "Google News answered 429 too many requests");
  const sg = /data-n-a-sg="([^"]+)"/.exec(page.text)?.[1];
  const ts = /data-n-a-ts="([^"]+)"/.exec(page.text)?.[1];
  if (!sg || !ts) return null;
  const req = JSON.stringify(["garturlreq", [["X", "X", ["X", "X"], null, null, 1, 1, "US:en", null, 1, null, null, null, null, null, 0, 1], "X", "X", 1, [1, 1, 1], 1, 1, null, 0, 0, null, 0], id, Number(ts), sg]);
  const payload = JSON.stringify([[["Fbv4je", req, null, "generic"]]]);
  await sleep(400);
  const res = await fetchText(BATCH_URL, { method: "POST", headers: { "content-type": "application/x-www-form-urlencoded;charset=UTF-8" }, body: `f.req=${encodeURIComponent(payload)}` });
  if (res.status === 429) throw new IndexError(429, "Google News answered 429 too many requests");
  const m = /"garturlres","([^"]+)"/.exec(res.text) ?? /\\"garturlres\\",\\"([^"\\]+)\\"/.exec(res.text);
  const decoded = m?.[1]?.replace(/\\u0026/g, "&").replace(/\\\//g, "/") ?? null;
  return decoded && /^https?:\/\//.test(decoded) ? decoded : null;
}
