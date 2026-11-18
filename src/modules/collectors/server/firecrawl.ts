import "server-only";
import { z } from "zod";
import { serverEnv } from "@/shared/server-env";
import { COUNTRY_NAMES } from "../rules/geography";
import { newsDate } from "../rules/news-date";
import type { RssItem } from "../rules/google-news";
import { IndexError } from "./google-news";
import { pauseProvider, waitTurn } from "./limiter";

/**
 * Firecrawl v2 (paid API under its own terms): the researcher's web search and
 * the fallback for pages that need JavaScript, and for PDFs. Two calls only:
 *   webSearch   → POST /v2/search  (links with title and description; no scrape)
 *   scrapePage  → POST /v2/scrape  (main-content markdown + metadata)
 * v2 has no `lang` on search; `country` (upper-case, default US) and
 * `location` (a place name) keep results in the right country, and the query
 * itself is written in the country's language by the caller. Scrapes render
 * as a visitor from the country, cap PDFs at 40 pages (1 credit a page) and
 * report the final address after redirects. Credits are counted per call so a
 * run's cost is visible. Nothing here writes to the database.
 */
export type FirecrawlConfig = { baseUrl: string; apiKey: string; pricePerCredit: number };

/** PDFs cost one credit a page: read at most this many. */
/** Pages read of a PDF (each costs a credit); FIRECRAWL_PDF_MAX_PAGES lowers it for credit-heavy sweeps (1–40). */
export const PDF_MAX_PAGES = Math.min(40, Math.max(1, Number(process.env.FIRECRAWL_PDF_MAX_PAGES) || 40));

export function firecrawlConfig(): FirecrawlConfig | null {
  const apiKey = serverEnv.FIRECRAWL_API_KEY;
  if (!apiKey) return null;
  return { baseUrl: (serverEnv.FIRECRAWL_BASE_URL ?? "https://api.firecrawl.dev").replace(/\/$/, ""), apiKey, pricePerCredit: serverEnv.FIRECRAWL_PRICE_PER_CREDIT ?? 0.001 };
}

const webRow = z.object({ url: z.string(), title: z.string().nullable().optional(), description: z.string().nullable().optional() });
const searchResponse = z.object({
  success: z.boolean().optional(),
  // v2: { web: [...], news: [...] }; a v1-style list is tolerated.
  data: z.union([z.object({ web: z.array(webRow).default([]) }).passthrough(), z.array(webRow)]).default({ web: [] }),
  creditsUsed: z.number().optional(),
});
const maybeText = z.string().nullable().optional();
const scrapeResponse = z.object({
  success: z.boolean().optional(),
  data: z
    .object({
      markdown: maybeText,
      metadata: z
        .object({
          title: maybeText,
          language: maybeText,
          url: maybeText,
          sourceURL: maybeText,
          statusCode: z.number().nullable().optional(),
          contentType: maybeText,
          numPages: z.number().nullable().optional(),
          totalPages: z.number().nullable().optional(),
          creditsUsed: z.number().nullable().optional(),
          publishedTime: maybeText,
          "article:published_time": maybeText,
          publishedDate: maybeText,
        })
        .passthrough()
        .optional(),
    })
    .optional(),
  creditsUsed: z.number().optional(),
});

export type WebResult = { url: string; title: string | null; description: string | null };
export type FirecrawlSearch = { results: WebResult[]; credits: number; costUsd: number };
export type FirecrawlScrape = {
  text: string;
  title: string | null;
  language: string | null;
  /** The final address after redirects (what the page is saved under). */
  url: string;
  publishedAt: string | null;
  /** A PDF longer than PDF_MAX_PAGES: how many pages it has (only the first PDF_MAX_PAGES were read). */
  truncatedFromPages: number | null;
  credits: number;
  costUsd: number;
};

async function call(config: FirecrawlConfig, path: string, body: unknown, timeoutMs: number, attempt = 1): Promise<unknown> {
  // One shared pace for every caller in the process (the radar's lanes, the chat): 429s were most failures (12 Nov 2026).
  await waitTurn("firecrawl");
  const res = await fetch(`${config.baseUrl}${path}`, {
    method: "POST",
    headers: { "content-type": "application/json", authorization: `Bearer ${config.apiKey}` },
    body: JSON.stringify(body),
    signal: AbortSignal.timeout(timeoutMs),
  });
  const text = await res.text();
  if (res.status === 429) {
    // The plan's per-minute window: wait for it to reset (everyone in the process waits), then try once more.
    pauseProvider("firecrawl");
    if (attempt < 2) return call(config, path, body, timeoutMs, attempt + 1);
    throw new IndexError(429, "Firecrawl answered 429 too many requests (the plan's per-minute limit)");
  }
  if (res.status === 402) {
    // Out of credits (owner decision 25): pause Firecrawl for an hour for everyone instead of failing every web feed
    // one after another; the runner treats it as a provider limit, so feeds stay due, and the worker alerts.
    pauseProvider("firecrawl", 60 * 60_000);
    throw new IndexError(402, "Firecrawl: no credits left (payment required)");
  }
  if (!res.ok) throw new IndexError(res.status, `Firecrawl answered HTTP ${res.status}: ${text.slice(0, 200)}`);
  try {
    return JSON.parse(text);
  } catch {
    throw new IndexError(res.status, "Firecrawl did not answer with JSON");
  }
}

const countryCode = (c: string | null | undefined) => (c && /^[A-Za-z]{2}$/.test(c) ? c.toUpperCase() : null);

/**
 * Web search in one country. `country` is ISO-3166 alpha-2 (any case); `recent` limits to the past year (`true`)
 * or the past month (`"month"`, a watch's repeat runs, owner decision 25).
 * `lang` is not a v2 search parameter: write the query in the language instead. (Firecrawl's `gov`
 * category is US .gov sites only, whatever the country, so it is not offered; 1 Nov 2026.)
 */
export async function webSearch(
  config: FirecrawlConfig,
  input: { query: string; lang?: string | null; country?: string | null; limit?: number; recent?: boolean | "month" },
): Promise<FirecrawlSearch> {
  const cc = countryCode(input.country);
  const raw = await call(
    config,
    "/v2/search",
    {
      query: input.query.slice(0, 500),
      limit: Math.min(Math.max(input.limit ?? 10, 1), 20),
      ...(cc ? { country: cc, ...(COUNTRY_NAMES[cc] ? { location: COUNTRY_NAMES[cc] } : {}) } : {}),
      ...(input.recent === "month" ? { tbs: "qdr:m" } : input.recent ? { tbs: "qdr:y" } : {}),
    },
    45_000,
  );
  const parsed = searchResponse.safeParse(raw);
  if (!parsed.success) throw new IndexError(200, "Firecrawl search answered in an unexpected shape");
  const rows = Array.isArray(parsed.data.data) ? parsed.data.data : parsed.data.data.web;
  const credits = parsed.data.creditsUsed ?? 1;
  return { results: rows.map((r) => ({ url: r.url, title: r.title ?? null, description: r.description ?? null })), credits, costUsd: credits * config.pricePerCredit };
}

const newsRow = z.object({ url: z.string(), title: z.string().nullable().optional(), date: z.string().nullable().optional(), snippet: z.string().nullable().optional() });
const newsResponse = z.object({ success: z.boolean().optional(), data: z.object({ news: z.array(newsRow).default([]) }).passthrough().default({ news: [] }), creditsUsed: z.number().optional() });

/**
 * News search in one country (Firecrawl `/v2/search` with source "news"; checked live 12 Nov 2026: "politie drone"
 * in BE → HLN, VRT, GVA articles, 2 credits). Results come with the publisher's own address, so nothing needs
 * decoding. Used when Google News blocks us (owner, 12 Nov 2026). Same shape as a Google News item.
 */
export async function newsSearchFirecrawl(config: FirecrawlConfig, input: { query: string; country?: string | null; limit?: number }, now: Date = new Date()): Promise<{ items: RssItem[]; credits: number; costUsd: number }> {
  const cc = countryCode(input.country);
  const raw = await call(
    config,
    "/v2/search",
    {
      query: input.query.slice(0, 500),
      sources: [{ type: "news" }],
      limit: Math.min(Math.max(input.limit ?? 10, 1), 20),
      ...(cc ? { country: cc, ...(COUNTRY_NAMES[cc] ? { location: COUNTRY_NAMES[cc] } : {}) } : {}),
    },
    45_000,
  );
  const parsed = newsResponse.safeParse(raw);
  if (!parsed.success) throw new IndexError(200, "Firecrawl news search answered in an unexpected shape");
  const credits = parsed.data.creditsUsed ?? 2;
  const items = parsed.data.data.news.map((r) => ({ title: r.title ?? r.url, link: r.url, publishedAt: newsDate(r.date, now), sourceName: null, sourceUrl: null }));
  return { items, credits, costUsd: credits * config.pricePerCredit };
}

/** The main text of one page (or the first PDF_MAX_PAGES of a PDF), rendered as a visitor from `country`. */
export async function scrapePage(config: FirecrawlConfig, url: string, opts: { country?: string | null; lang?: string | null } = {}): Promise<FirecrawlScrape> {
  const cc = countryCode(opts.country);
  const lang = opts.lang && /^[a-z]{2,3}$/i.test(opts.lang) ? opts.lang.toLowerCase() : null;
  const raw = await call(
    config,
    "/v2/scrape",
    {
      url,
      formats: ["markdown"],
      onlyMainContent: true,
      timeout: 40_000,
      parsers: [{ type: "pdf", maxPages: PDF_MAX_PAGES }],
      ...(cc ? { location: { country: cc, ...(lang ? { languages: [lang] } : {}) } } : {}),
    },
    60_000,
  );
  const parsed = scrapeResponse.safeParse(raw);
  if (!parsed.success || !parsed.data.data) throw new IndexError(200, "Firecrawl scrape answered in an unexpected shape");
  const d = parsed.data.data;
  const m = d.metadata;
  const credits = parsed.data.creditsUsed ?? m?.creditsUsed ?? m?.numPages ?? 1;
  const pages = m?.totalPages ?? m?.numPages ?? null;
  return {
    text: (d.markdown ?? "").replace(/!\[[^\]]*\]\([^)]*\)/g, "").replace(/\[([^\]]*)\]\([^)]*\)/g, "$1"),
    title: m?.title ?? null,
    language: m?.language ?? null,
    url: m?.url ?? m?.sourceURL ?? url,
    publishedAt: m?.publishedTime ?? m?.["article:published_time"] ?? m?.publishedDate ?? null,
    truncatedFromPages: pages !== null && pages > PDF_MAX_PAGES ? pages : null,
    credits,
    costUsd: credits * config.pricePerCredit,
  };
}

const rawResponse = z.object({
  success: z.boolean().optional(),
  data: z.object({ rawHtml: maybeText, markdown: maybeText, metadata: z.object({ statusCode: z.number().nullable().optional(), creditsUsed: z.number().nullable().optional() }).passthrough().optional() }).optional(),
  creditsUsed: z.number().optional(),
});

/**
 * One address as Firecrawl fetched it, unchanged: `rawHtml` (also an RSS feed's XML; uasweekly.com refuses this host,
 * checked 18 Nov 2026) or the whole page as `markdown` (a list page rendered for us; CASA's ReOC list). For collectors
 * that parse a fixed source themselves, not for saving a page (that is `scrapePage`).
 */
export async function scrapeRaw(config: FirecrawlConfig, url: string, format: "rawHtml" | "markdown"): Promise<{ content: string; statusCode: number | null; credits: number; costUsd: number }> {
  const raw = await call(config, "/v2/scrape", { url, formats: [format], onlyMainContent: format === "markdown", timeout: 40_000 }, 60_000);
  const parsed = rawResponse.safeParse(raw);
  if (!parsed.success || !parsed.data.data) throw new IndexError(200, "Firecrawl scrape answered in an unexpected shape");
  const d = parsed.data.data;
  const credits = parsed.data.creditsUsed ?? d.metadata?.creditsUsed ?? 1;
  return { content: (format === "rawHtml" ? d.rawHtml : d.markdown) ?? "", statusCode: d.metadata?.statusCode ?? null, credits, costUsd: credits * config.pricePerCredit };
}
