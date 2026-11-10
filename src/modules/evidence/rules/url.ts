/**
 * URL normalisation for the source_item natural key (FR-SRC-5, 9.4):
 * the same page reached through tracking links, `www.`, a default port, a
 * fragment or a trailing slash gives the same key.
 * - Only http(s); anything else (or an unparseable string) throws TypeError.
 * - Scheme and host lower-cased, leading `www.` stripped, ports 80/443 dropped.
 * - Fragment dropped. Tracking params removed; the rest sorted by key (stable).
 * - Trailing slash removed from the path, except the root `/`. Path case kept.
 * Mirrored in SQL only if P3 needs it there (then parity-tested).
 */

/** Exact tracking params removed from every URL. Any `utm_*` param is removed too. */
export const TRACKING_PARAMS = [
  "fbclid",
  "gclid",
  "mc_cid",
  "mc_eid",
  "msclkid",
  "_hsenc",
  "_hsmkt",
] as const;

/** Prefix of tracking params removed whatever follows it (`utm_source`, `utm_medium`, …). */
export const TRACKING_PARAM_PREFIX = "utm_";

const TRACKING_SET: ReadonlySet<string> = new Set(TRACKING_PARAMS);

export function isTrackingParam(key: string): boolean {
  const k = key.toLowerCase();
  return k.startsWith(TRACKING_PARAM_PREFIX) || TRACKING_SET.has(k);
}

export function normalizeUrl(raw: string): string {
  let url: URL;
  try {
    url = new URL(raw.trim());
  } catch {
    throw new TypeError(`Not a valid URL: ${raw}`);
  }
  // The URL parser already lower-cases scheme and host and drops default ports.
  if (url.protocol !== "http:" && url.protocol !== "https:") {
    throw new TypeError(`Only http(s) URLs can be a source item: ${raw}`);
  }

  if (url.hostname.startsWith("www.")) url.hostname = url.hostname.slice(4);
  url.hash = "";

  const kept = [...url.searchParams].filter(([key]) => !isTrackingParam(key));
  // Array sort is stable, so repeated keys keep their original order.
  kept.sort(([a], [b]) => (a < b ? -1 : a > b ? 1 : 0));
  url.search = kept.length > 0 ? new URLSearchParams(kept).toString() : "";

  if (url.pathname.length > 1) url.pathname = url.pathname.replace(/\/+$/, "") || "/";

  return url.toString();
}
