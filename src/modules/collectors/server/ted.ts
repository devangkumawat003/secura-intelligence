import "server-only";
import { TED_SEARCH_URL, tedNoticeToPage, tedResponseSchema, tedSearchBody, type NoticePage } from "../rules/ted";
import { fetchText } from "./db";
import { IndexError } from "./google-news";

/** Lane 1 tool: tender_search(register ted, country, since) → notices as pages. No key. */
export async function tenderSearchTed(input: { country: string | null; sinceYyyymmdd: string; limit: number }): Promise<{ total: number; pages: NoticePage[] }> {
  const body = tedSearchBody({ country: input.country, sinceYyyymmdd: input.sinceYyyymmdd, limit: Math.min(input.limit, 100) });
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
  const pages = parsed.data.notices.map(tedNoticeToPage).filter((p): p is NoticePage => p !== null);
  return { total: parsed.data.totalNoticeCount ?? pages.length, pages };
}
