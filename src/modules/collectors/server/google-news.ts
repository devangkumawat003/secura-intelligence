import "server-only";
import { googleNewsRssUrl, isGoogleNewsLink, isNewsFeedText, parseFeedItems, type RssItem } from "../rules/google-news";
import { fetchText, sleep } from "./db";
import { pauseProvider, waitTurn } from "./limiter";

function tooMany(status = 429): IndexError {
  // Nobody asks Google News for 15 minutes (limiter BLOCK_PAUSE); the feed falls back to Firecrawl news meanwhile.
  pauseProvider("google");
  return new IndexError(status, status === 429 ? "Google News answered 429 too many requests" : "Google News answered HTTP 503 (its unusual-traffic block)");
}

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
  await waitTurn("google");
  const res = await fetchText(url, { headers: { accept: "application/rss+xml, application/xml;q=0.9, */*;q=0.5" } });
  if (res.status === 429 || res.status === 503) throw tooMany(res.status);
  if (res.status >= 400) throw new IndexError(res.status, `Google News answered HTTP ${res.status}`);
  // A 200 that is not a feed (a consent or error page) used to parse as 0 items and "succeed" (remediation plan
  // Phase 4): it is a failed search, so the feed's read-from point stays where it was (rules/cursor.ts).
  if (!isNewsFeedText(res.text)) throw new IndexError(res.status, `Google News answered HTTP ${res.status} with a page that is not a news feed`);
  return parseFeedItems(res.text);
}

const BATCH_URL = "https://news.google.com/_/DotsSplashUi/data/batchexecute";

/**
 * Decoded links, kept for the life of the process (the radar worker runs for days): the same article turns up in
 * several searches and on every later run, and each decode costs two Google calls (12 Nov 2026: the first radar
 * test was blocked). Oldest entries leave first past the cap.
 */
const DECODED_CAP = 50_000;
const decoded = new Map<string, string>();
function remember(id: string, url: string): void {
  if (decoded.size >= DECODED_CAP) {
    const oldest = decoded.keys().next().value;
    if (oldest !== undefined) decoded.delete(oldest);
  }
  decoded.set(id, url);
}

/** The publisher's URL behind a Google News link, or null when it cannot be decoded (the link is then skipped and counted). */
export async function resolveGoogleNewsLink(link: string): Promise<string | null> {
  if (!isGoogleNewsLink(link)) return link;
  const id = new URL(link).pathname.split("/").pop();
  if (!id) return null;
  const cached = decoded.get(id);
  if (cached) return cached;
  const url = await decodeOnce(id);
  if (url) remember(id, url);
  return url;
}

async function decodeOnce(id: string): Promise<string | null> {
  await waitTurn("google");
  const page = await fetchText(`https://news.google.com/rss/articles/${id}`);
  if (page.status === 429 || page.status === 503) throw tooMany(page.status);
  const sg = /data-n-a-sg="([^"]+)"/.exec(page.text)?.[1];
  const ts = /data-n-a-ts="([^"]+)"/.exec(page.text)?.[1];
  if (!sg || !ts) return null;
  const req = JSON.stringify(["garturlreq", [["X", "X", ["X", "X"], null, null, 1, 1, "US:en", null, 1, null, null, null, null, null, 0, 1], "X", "X", 1, [1, 1, 1], 1, 1, null, 0, 0, null, 0], id, Number(ts), sg]);
  const payload = JSON.stringify([[["Fbv4je", req, null, "generic"]]]);
  await sleep(400);
  const res = await fetchText(BATCH_URL, { method: "POST", headers: { "content-type": "application/x-www-form-urlencoded;charset=UTF-8" }, body: `f.req=${encodeURIComponent(payload)}` });
  if (res.status === 429 || res.status === 503) throw tooMany(res.status);
  const m = /"garturlres","([^"]+)"/.exec(res.text) ?? /\\"garturlres\\",\\"([^"\\]+)\\"/.exec(res.text);
  const url = m?.[1]?.replace(/\\u0026/g, "&").replace(/\\\//g, "/") ?? null;
  return url && /^https?:\/\//.test(url) ? url : null;
}
