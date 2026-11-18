import "server-only";
import { boampPageSchema, boampRecordSchema, boampRecordToPage, boampRelevant, boampWhere, type BoampConfig, type BoampPage } from "../rules/boamp";
import { fetchText, sleep } from "./db";
import { IndexError } from "./google-news";

/**
 * The BOAMP connector (rules/boamp.ts): notices published since `since` with a drone word in the subject, newest
 * first, 100 a request, up to `maxRequests`. Each kept notice is a page with its register fields.
 */
const GAP_MS = 1_000;

export async function tenderSearchBoamp(cfg: BoampConfig, since: Date): Promise<{ pages: BoampPage[]; scanned: number; unreadable: number; capped: boolean }> {
  const pages = new Map<string, BoampPage>();
  let scanned = 0;
  let unreadable = 0;
  let total = Infinity;
  let offset = 0;
  let requests = 0;
  const where = boampWhere(cfg.words, since.toISOString().slice(0, 10));
  while (offset < total && requests < cfg.maxRequests) {
    if (requests > 0) await sleep(GAP_MS);
    requests += 1;
    const url = new URL(cfg.apiUrl);
    url.searchParams.set("where", where);
    url.searchParams.set("order_by", "dateparution desc");
    url.searchParams.set("limit", "100");
    url.searchParams.set("offset", String(offset));
    const res = await fetchText(url.toString(), { headers: { accept: "application/json" }, timeoutMs: 60_000 });
    if (res.status === 429) throw new IndexError(429, "BOAMP answered 429 too many requests");
    if (res.status >= 400) throw new IndexError(res.status, `BOAMP answered HTTP ${res.status}: ${res.text.slice(0, 200)}`);
    let json: unknown;
    try {
      json = JSON.parse(res.text);
    } catch {
      throw new IndexError(res.status, "BOAMP did not answer with JSON");
    }
    const page = boampPageSchema.safeParse(json);
    if (!page.success) throw new IndexError(res.status, "BOAMP answered in an unexpected shape");
    total = page.data.total_count;
    if (page.data.results.length === 0) break;
    for (const raw of page.data.results) {
      scanned += 1;
      const rec = boampRecordSchema.safeParse(raw);
      if (!rec.success) {
        unreadable += 1;
        continue;
      }
      if (!boampRelevant(rec.data, cfg)) continue;
      const p = boampRecordToPage(rec.data);
      if (p) pages.set(p.url, p);
      else unreadable += 1;
    }
    offset += page.data.results.length;
  }
  return { pages: [...pages.values()], scanned, unreadable, capped: offset < total };
}
