import "server-only";
import { ocdsPackageSchema, ocdsRelevant, ocdsReleaseSchema, ocdsReleaseToPage, type OcdsConfig, type OcdsPage } from "../rules/ocds";
import { fetchText, sleep } from "./db";
import { IndexError } from "./google-news";

const REQUEST_GAP_MS = 500;

/**
 * Register tool for OCDS portals: page through the release packages updated
 * since the last run (cursor in links.next), keep the drone ones, turn each
 * into a page with its register fields. Stops at `maxRequests` and says so.
 */
export async function tenderSearchOcds(cfg: OcdsConfig, publisher: string, since: Date): Promise<{ scanned: number; unreadable: number; pages: OcdsPage[]; capped: boolean }> {
  const url = new URL(cfg.apiUrl);
  url.searchParams.set("updatedFrom", since.toISOString().slice(0, 19));
  url.searchParams.set("limit", "100");
  let next: string | null = url.toString();
  let requests = 0;
  let scanned = 0;
  let unreadable = 0;
  const pages = new Map<string, OcdsPage>();
  while (next && requests < cfg.maxRequests) {
    if (requests > 0) await sleep(REQUEST_GAP_MS);
    requests += 1;
    const res = await fetchText(next, { headers: { accept: "application/json" }, timeoutMs: 30_000 });
    if (res.status === 429) throw new IndexError(429, `${publisher} answered 429 too many requests`);
    if (res.status >= 400) throw new IndexError(res.status, `${publisher} answered HTTP ${res.status}: ${res.text.slice(0, 200)}`);
    let json: unknown;
    try {
      json = JSON.parse(res.text);
    } catch {
      throw new IndexError(res.status, `${publisher} did not answer with JSON`);
    }
    const pkg = ocdsPackageSchema.safeParse(json);
    if (!pkg.success) throw new IndexError(res.status, `${publisher} answered in an unexpected shape`);
    for (const raw of pkg.data.releases) {
      scanned += 1;
      const rel = ocdsReleaseSchema.safeParse(raw);
      if (!rel.success) {
        // Never dropped silently: the run reports how many it could not read.
        unreadable += 1;
        continue;
      }
      if (!ocdsRelevant(rel.data, cfg)) continue;
      const page = ocdsReleaseToPage(raw, cfg, publisher);
      // A later release of the same notice replaces the earlier one in this run.
      if (page) pages.set(page.url, page);
    }
    next = pkg.data.links?.next ?? null;
  }
  return { scanned, unreadable, pages: [...pages.values()], capped: next !== null };
}
