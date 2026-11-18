import "server-only";
import { TED_MAX_PAGES, TED_PAGE_SIZE, TED_SEARCH_URL, tedNoticeToPage, tedResponseSchema, tedSearchBody, type NoticePage } from "../rules/ted";
import { fetchText, sleep } from "./db";
import { IndexError } from "./google-news";

const PAGE_GAP_MS = 500;

/**
 * Lane 1 tool: tender_search(register ted, country, since) → notices as pages. No key.
 * Phase 4 item 4 (19 Nov 2026): every page of results, not only the first 50 (`limit` is the page size, up to 100;
 * `maxPages` caps the pages; default 1 = the research tools' one short page, the register feed asks for TED_MAX_PAGES). The runner still stops saving at the feed's page budget; known notices cost nothing.
 */
export async function tenderSearchTed(input: { country: string | null; sinceYyyymmdd: string; limit: number; maxPages?: number }): Promise<{ total: number; pages: NoticePage[]; fetchedPages: number; capped: boolean }> {
  const size = Math.max(1, Math.min(input.limit, TED_PAGE_SIZE));
  const maxPages = Math.max(1, Math.min(input.maxPages ?? 1, TED_MAX_PAGES));
  const out = new Map<string, NoticePage>();
  let total = 0;
  let fetchedPages = 0;
  let seen = 0;
  for (let page = 1; page <= maxPages; page++) {
    if (page > 1) await sleep(PAGE_GAP_MS);
    const body = tedSearchBody({ country: input.country, sinceYyyymmdd: input.sinceYyyymmdd, limit: size, page });
    const res = await fetchText(TED_SEARCH_URL, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify(body), timeoutMs: 30_000 });
    if (res.status === 429) throw new IndexError(429, "TED answered 429 too many requests");
    if (res.status >= 400) throw new IndexError(res.status, `TED answered HTTP ${res.status}: ${res.text.slice(0, 200)}`);
    let json: unknown;
    try {
      json = JSON.parse(res.text);
    } catch {
      throw new IndexError(res.status, "TED did not answer with JSON");
    }
    const parsed = tedResponseSchema.safeParse(json);
    if (!parsed.success) throw new IndexError(res.status, "TED answered in an unexpected shape");
    fetchedPages += 1;
    total = parsed.data.totalNoticeCount ?? total;
    seen += parsed.data.notices.length;
    for (const raw of parsed.data.notices) {
      const p = tedNoticeToPage(raw);
      if (p) out.set(p.url, p);
    }
    if (parsed.data.notices.length < size || seen >= total) break;
  }
  return { total: total || out.size, pages: [...out.values()], fetchedPages, capped: seen < total };
}
