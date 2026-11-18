import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { PDF_MAX_PAGES, newsSearchFirecrawl, scrapePage, webSearch, type FirecrawlConfig } from "./firecrawl";
import { configureBlockPause, configureGap, resetGates } from "./limiter";

// The shared pace is tested in limiter.test.ts; no waiting here.
beforeEach(() => {
  resetGates();
  configureGap("firecrawl", 0);
  configureBlockPause("firecrawl", 0);
});

const config: FirecrawlConfig = { baseUrl: "https://fc.test", apiKey: "fc-test", pricePerCredit: 0.001 };

function mockFetch(status: number, body: unknown) {
  const calls: { url: string; body: Record<string, unknown> }[] = [];
  vi.stubGlobal(
    "fetch",
    vi.fn(async (url: string, init: { body: string }) => {
      calls.push({ url, body: JSON.parse(init.body) as Record<string, unknown> });
      return new Response(typeof body === "string" ? body : JSON.stringify(body), { status });
    }),
  );
  return calls;
}

afterEach(() => vi.unstubAllGlobals());

describe("webSearch (Firecrawl v2)", () => {
  it("calls /v2/search with the country upper-case and its name as location; reads data.web", async () => {
    const calls = mockFetch(200, { success: true, data: { web: [{ url: "https://www.politiet.no/a", title: "Droner", description: "d", position: 1 }] }, creditsUsed: 2 });
    const r = await webSearch(config, { query: "politiet drone", country: "no", lang: "no", limit: 50, recent: true });
    expect(calls[0]?.url).toBe("https://fc.test/v2/search");
    expect(calls[0]?.body).toMatchObject({ query: "politiet drone", limit: 20, country: "NO", location: "Norway", tbs: "qdr:y" });
    expect(calls[0]?.body).not.toHaveProperty("categories");
    expect(calls[0]?.body).not.toHaveProperty("lang");
    expect(r.results).toEqual([{ url: "https://www.politiet.no/a", title: "Droner", description: "d" }]);
    expect(r.credits).toBe(2);
    expect(r.costUsd).toBeCloseTo(0.002);
  });
  it("sends no country when none is known (no silent US default from us)", async () => {
    const calls = mockFetch(200, { success: true, data: { web: [] } });
    await webSearch(config, { query: "x" });
    expect(calls[0]?.body).not.toHaveProperty("country");
    expect(calls[0]?.body).not.toHaveProperty("location");
  });
  it("tolerates a v1-style list", async () => {
    mockFetch(200, { success: true, data: [{ url: "https://a.no", title: null }] });
    expect((await webSearch(config, { query: "x" })).results).toEqual([{ url: "https://a.no", title: null, description: null }]);
  });
  it.each([
    [429, /too many requests/],
    [402, /no credits/],
    [500, /HTTP 500/],
  ])("HTTP %s → a clear error", async (status, msg) => {
    mockFetch(status, "nope");
    await expect(webSearch(config, { query: "x" })).rejects.toThrow(msg);
  });
});

describe("scrapePage (Firecrawl v2)", () => {
  it("caps PDFs, renders as a visitor from the country, saves under the final URL", async () => {
    const calls = mockFetch(200, {
      success: true,
      data: { markdown: "Tekst ![img](a.png) og [lenke](https://x)", metadata: { title: "Politiet", language: "nb", sourceURL: "http://politiet.no", url: "https://www.politiet.no/", statusCode: 200, creditsUsed: 1 } },
    });
    const r = await scrapePage(config, "http://politiet.no", { country: "no", lang: "no" });
    expect(calls[0]?.url).toBe("https://fc.test/v2/scrape");
    expect(calls[0]?.body).toMatchObject({ parsers: [{ type: "pdf", maxPages: PDF_MAX_PAGES }], location: { country: "NO", languages: ["no"] }, onlyMainContent: true });
    expect(r.url).toBe("https://www.politiet.no/");
    expect(r.text).toBe("Tekst  og lenke");
    expect(r.credits).toBe(1);
    expect(r.truncatedFromPages).toBeNull();
  });
  it("a long PDF: says how many pages it had and counts pages as credits", async () => {
    mockFetch(200, { success: true, data: { markdown: "pdf text", metadata: { sourceURL: "https://a.no/x.pdf", numPages: 40, totalPages: 280, contentType: "application/pdf" } } });
    const r = await scrapePage(config, "https://a.no/x.pdf");
    expect(r.truncatedFromPages).toBe(280);
    expect(r.credits).toBe(40);
    expect(r.url).toBe("https://a.no/x.pdf");
  });
  it("finds the publish date under any of its names", async () => {
    mockFetch(200, { success: true, data: { markdown: "t", metadata: { "article:published_time": "2026-06-22T08:00:00Z" } } });
    expect((await scrapePage(config, "https://a.no")).publishedAt).toBe("2026-06-22T08:00:00Z");
  });
});

describe("newsSearchFirecrawl (Firecrawl v2, source news)", () => {
  it("asks for news in the country and returns items with the publisher's address and a date", async () => {
    const calls = mockFetch(200, { success: true, creditsUsed: 2, data: { news: [{ title: "Politie maakt jacht op inbrekers met drone", url: "https://www.hln.be/leuven/x", date: "3 days ago", snippet: "…" }] } });
    const r = await newsSearchFirecrawl(config, { query: "politie drone", country: "be", limit: 5 }, new Date("2026-11-12T12:00:00Z"));
    expect(calls[0]?.url).toBe("https://fc.test/v2/search");
    expect(calls[0]?.body).toMatchObject({ query: "politie drone", sources: [{ type: "news" }], country: "BE", location: "Belgium", limit: 5 });
    expect(r.items).toEqual([{ title: "Politie maakt jacht op inbrekers met drone", link: "https://www.hln.be/leuven/x", publishedAt: "2026-11-09T12:00:00.000Z", sourceName: null, sourceUrl: null }]);
    expect(r.credits).toBe(2);
  });
});

describe("Firecrawl per-minute limit", () => {
  it("a 429 waits for the window and tries once more, then gives up", async () => {
    const calls = mockFetch(429, { success: false, error: "Rate limit exceeded" });
    await expect(webSearch(config, { query: "politie drone", country: "BE" })).rejects.toThrow(/too many requests/);
    expect(calls).toHaveLength(2);
  });
});
