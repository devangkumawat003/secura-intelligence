import "server-only";
import { fetchAndCleanPage } from "@/modules/evidence/server";
import { isWaybackUrl, parseWaybackAvailable, waybackLookupUrl, waybackRawUrl, waybackTitle, waybackViewUrl } from "../rules/wayback";
import { fetchText } from "./db";

export type WaybackCopy = {
  /** The archive address the copy is saved under (what a person opens). */
  viewUrl: string;
  capturedOn: string;
  title: string;
  publisher: string | null;
  /** The article's own date from its metadata, never the capture day. */
  publishDate: string | null;
  language: string | null;
  text: string;
};

/**
 * The Internet Archive's closest public copy of a page we could not fetch (owner decision 16, 3 Nov 2026). Null when
 * there is no 200 capture or the copy has too little text. Never throws: a failed lookup leaves the page failed.
 */
export async function waybackCopy(url: string): Promise<WaybackCopy | null> {
  if (isWaybackUrl(url)) return null;
  try {
    const res = await fetchText(waybackLookupUrl(url), { timeoutMs: 20_000 });
    if (res.status !== 200) return null;
    const capture = parseWaybackAvailable(JSON.parse(res.text));
    if (!capture) return null;
    const page = await fetchAndCleanPage(waybackRawUrl(capture.timestamp, url));
    if (page.text.trim().length < 200) return null;
    return {
      viewUrl: waybackViewUrl(capture.timestamp, url),
      capturedOn: capture.capturedOn,
      title: waybackTitle(page.title, url, capture.capturedOn),
      publisher: page.publisher,
      publishDate: page.publishDate,
      language: page.language,
      text: page.text,
    };
  } catch {
    return null;
  }
}
