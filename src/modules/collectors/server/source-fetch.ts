import "server-only";
import { checkIndexUrl, type Db } from "./db";
import { firecrawlConfig, scrapeRaw } from "./firecrawl";
import { IndexError } from "./google-news";

/**
 * Reads a fixed source address a collector parses itself (a newsroom feed, a regulator's list, DJI's Case Planet):
 * our own fetch first, decoded in the source's encoding; when the site refuses this host (no answer, 403, 5xx) and
 * Firecrawl is on, Firecrawl fetches it instead (owner decision 16: Firecrawl does the fetching for sites that block
 * plain fetches). `via: "firecrawl"` skips our own fetch for a site known to refuse it (casa.gov.au, 18 Nov 2026).
 * A refusal with no Firecrawl is an `IndexError`, so the run fails and says why.
 */
export type SourceFetch = { text: string; costUsd: number; via: "direct" | "firecrawl" };

const UA = "Mozilla/5.0 (compatible; SecuraMarketingIntelligence/0.1; research feeds)";

async function direct(url: string, encoding: string, timeoutMs: number): Promise<{ status: number; text: string }> {
  checkIndexUrl(url);
  const res = await fetch(url, { headers: { "user-agent": UA, accept: "*/*" }, signal: AbortSignal.timeout(timeoutMs) });
  const bytes = new Uint8Array(await res.arrayBuffer());
  return { status: res.status, text: new TextDecoder(encoding).decode(bytes) };
}

export async function fetchSourceText(
  db: Db,
  url: string,
  opts: { format?: "rawHtml" | "markdown"; encoding?: string; timeoutMs?: number; via?: "direct" | "firecrawl" } = {},
): Promise<SourceFetch> {
  const format = opts.format ?? "rawHtml";
  let why: string;
  if (opts.via !== "firecrawl") {
    try {
      const res = await direct(url, opts.encoding ?? "utf-8", opts.timeoutMs ?? 30_000);
      if (res.status < 400) return { text: res.text, costUsd: 0, via: "direct" };
      if (res.status !== 403 && res.status < 500) throw new IndexError(res.status, `${new URL(url).hostname} answered HTTP ${res.status}`);
      why = `HTTP ${res.status}`;
    } catch (err) {
      if (err instanceof IndexError) throw err;
      why = err instanceof Error ? err.message : String(err);
    }
  } else why = "this site refuses our own fetch";
  const fc = firecrawlConfig();
  const { data: sw } = await db.from("job_switch").select("enabled").eq("job", "firecrawl").maybeSingle();
  if (!fc || sw?.enabled === false) throw new IndexError(0, `${new URL(url).hostname} could not be read (${why}) and Firecrawl is ${fc ? "switched off" : "not set up"}`);
  const r = await scrapeRaw(fc, url, format);
  if (r.statusCode !== null && r.statusCode >= 400) throw new IndexError(r.statusCode, `${new URL(url).hostname} answered HTTP ${r.statusCode} through Firecrawl`);
  return { text: r.content, costUsd: r.costUsd, via: "firecrawl" };
}
