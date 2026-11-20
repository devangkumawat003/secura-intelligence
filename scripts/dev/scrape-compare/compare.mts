/**
 * One-off test (20 Nov 2026, owner OK'd): cloud Firecrawl vs self-hosted Firecrawl + SearXNG vs our plain fetch,
 * on real radar queries and real saved pages. READ ONLY: saves no page, writes nothing to the database.
 *
 *   SELF_FIRECRAWL_URL=http://127.0.0.1:3012 CLOUD_CREDIT_CAP=450 \
 *   npx tsx --env-file=.env.local --import ./scripts/seed/real/register.mjs scripts/dev/scrape-compare/compare.mts <out-dir>
 *
 * Per page it checks whether each copy still contains the quotes of the facts that cite it (the quote check
 * the app uses), so "it fetched something" is not counted as success when the text is a block page.
 */
import { createClient } from "@supabase/supabase-js";
import { appendFileSync, mkdirSync, writeFileSync } from "node:fs";
import path from "node:path";
import { webSearch, newsSearchFirecrawl, type FirecrawlConfig } from "@/modules/collectors/server/firecrawl";
import { fetchAndCleanPage } from "@/modules/evidence/server/pages/fetch-page";
import { checkQuote } from "@/modules/extraction/rules/quote-check";

const OUT = process.argv[2] ?? "scrape-compare-out";
mkdirSync(OUT, { recursive: true });
const LOG = path.join(OUT, process.env.ONLY_PAGES ? "pages.jsonl" : "rows.jsonl");
writeFileSync(LOG, "");
const log = (row: unknown) => appendFileSync(LOG, JSON.stringify(row) + "\n");

const N = { web: 50, news: 20, html: 90, pdf: 20, wayback: 15 };
const PDF_PAGES = 5;
const CAP = Number(process.env.CLOUD_CREDIT_CAP ?? 450);

const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL!, process.env.SUPABASE_SERVICE_ROLE_KEY!, { auth: { persistSession: false } });
const cloud: FirecrawlConfig = { baseUrl: "https://api.firecrawl.dev", apiKey: process.env.FIRECRAWL_API_KEY ?? "", pricePerCredit: 0.001 };
const self: FirecrawlConfig = { baseUrl: (process.env.SELF_FIRECRAWL_URL ?? "http://127.0.0.1:3012").replace(/\/$/, ""), apiKey: "local", pricePerCredit: 0 };
if (!cloud.apiKey) throw new Error("FIRECRAWL_API_KEY missing");
let cloudCredits = 0;
const cloudOk = () => cloudCredits < CAP;

// Seeded shuffle so a re-run picks the same sample.
let seed = 20261120;
const rnd = () => ((seed = (seed * 1103515245 + 12345) % 2 ** 31) / 2 ** 31);
const shuffle = <T,>(a: T[]) => { for (let i = a.length - 1; i > 0; i--) { const j = Math.floor(rnd() * (i + 1)); [a[i], a[j]] = [a[j]!, a[i]!]; } return a; };
const DRONE = /dron|droon|drohn|uav|rpas|uas\b|dock|quadcop|drone-in-a-box|bezpiloto|miehittämät/i;
const ms = async <T,>(f: () => Promise<T>) => { const t = Date.now(); try { return { ok: true as const, v: await f(), ms: Date.now() - t }; } catch (e) { return { ok: false as const, err: e instanceof Error ? e.message.slice(0, 200) : String(e), ms: Date.now() - t }; } };

async function pageRows<T>(q: () => any, want: number): Promise<T[]> {
  const out: T[] = [];
  for (let from = 0; out.length < want * 40 && from < 40_000; from += 1000) {
    const { data, error } = await q().range(from, from + 999);
    if (error) throw error;
    out.push(...(data as T[]));
    if (data.length < 1000) break;
  }
  return out;
}

// ---------- samples ----------
type Q = { query: string; language: string | null; country: string | null; feed: { lane: string; kind: string; enabled: boolean } | null };
const qs = await pageRows<Q>(() => db.from("feed_query").select("query,language,country,feed:feed_id(lane,kind,enabled)").is("retired_at", null).order("id"), 120);
const webQ = shuffle(qs.filter((q) => q.feed?.enabled && q.feed.kind === "site")).slice(0, N.web);
const newsQ = shuffle(qs.filter((q) => q.feed?.enabled && q.feed.kind === "account_watch")).slice(0, N.news);

type Ev = { quote: string; source_item: { id: string; url: string; file_type: string | null; capture_kind: string } | null };
const evs = await pageRows<Ev>(() => db.from("claim_evidence").select("quote,source_item:source_item_id(id,url,file_type,capture_kind)").order("id"), 200);
const byItem = new Map<string, { url: string; pdf: boolean; quotes: string[] }>();
for (const e of evs) {
  const s = e.source_item;
  if (!s || !/^https?:\/\//.test(s.url) || !e.quote?.trim()) continue;
  if (!["web", "page", "pdf", "file"].includes(s.capture_kind) && !s.capture_kind.startsWith("web")) continue;
  const it = byItem.get(s.id) ?? { url: s.url, pdf: s.file_type === "pdf" || /\.pdf($|\?)/i.test(s.url), quotes: [] };
  if (it.quotes.length < 4) it.quotes.push(e.quote);
  byItem.set(s.id, it);
}
const items = shuffle([...byItem.values()]);
const wayback = items.filter((i) => /web\.archive\.org\/web\/\d+/.test(i.url)).slice(0, N.wayback)
  .map((i) => ({ ...i, url: i.url.replace(/^https?:\/\/web\.archive\.org\/web\/\d+[a-z_]*\//, ""), group: "wayback-original" }));
const live = items.filter((i) => !/web\.archive\.org/.test(i.url));
const pages = [
  ...live.filter((i) => !i.pdf).slice(0, N.html).map((i) => ({ ...i, group: "html" })),
  ...live.filter((i) => i.pdf).slice(0, N.pdf).map((i) => ({ ...i, group: "pdf" })),
  ...wayback,
];
console.log(`sample: ${webQ.length} web queries, ${newsQ.length} news queries, ${pages.length} pages (${pages.filter((p) => p.group === "pdf").length} pdf, ${wayback.length} wayback originals)`);

if (process.env.SAMPLE_ONLY) {
  console.log(pages.slice(0, 5).map((p) => [p.group, p.url, p.quotes.length]));
  process.exit(0);
}
// ---------- searches ----------
if (process.env.ONLY_PAGES) { webQ.length = 0; newsQ.length = 0; }
for (const [i, q] of webQ.entries()) {
  const inp = { query: q.query, lang: q.language, country: q.country, limit: 10 };
  const s = await ms(() => webSearch(self, inp));
  const c = cloudOk() ? await ms(() => webSearch(cloud, inp)) : null;
  if (c?.ok) cloudCredits += c.v.credits;
  const urls = (r: typeof s | null) => (r?.ok ? r.v.results.map((x) => x.url) : []);
  const rel = (r: typeof s | null) => (r?.ok ? r.v.results.filter((x) => DRONE.test(`${x.title} ${x.description} ${x.url}`)).length : 0);
  const su = urls(s), cu = urls(c);
  log({ kind: "web", query: q.query, country: q.country, self: { ok: s.ok, n: su.length, drone: rel(s), ms: s.ms, err: s.ok ? null : s.err }, cloud: c && { ok: c.ok, n: cu.length, drone: rel(c), ms: c.ms, credits: c.ok ? c.v.credits : 0, err: c.ok ? null : c.err }, overlap: su.filter((u) => cu.includes(u)).length });
  process.stdout.write(`\rweb ${i + 1}/${webQ.length} cloud credits ${cloudCredits}`);
}
console.log();
for (const [i, q] of newsQ.entries()) {
  const inp = { query: q.query, country: q.country, limit: 10 };
  const s = await ms(() => newsSearchFirecrawl(self, inp));
  const c = cloudOk() ? await ms(() => newsSearchFirecrawl(cloud, inp)) : null;
  if (c?.ok) cloudCredits += c.v.credits;
  const dated = (r: typeof s | null) => (r?.ok ? r.v.items.filter((x) => x.publishedAt).length : 0);
  log({ kind: "news", query: q.query, country: q.country, self: { ok: s.ok, n: s.ok ? s.v.items.length : 0, dated: dated(s), ms: s.ms, err: s.ok ? null : s.err }, cloud: c && { ok: c.ok, n: c.ok ? c.v.items.length : 0, dated: dated(c), ms: c.ms, credits: c.ok ? c.v.credits : 0, err: c.ok ? null : c.err } });
  process.stdout.write(`\rnews ${i + 1}/${newsQ.length} cloud credits ${cloudCredits}`);
}
console.log();

// ---------- pages ----------
const strip = (md: string) => md.replace(/!\[[^\]]*\]\([^)]*\)/g, "").replace(/\[([^\]]*)\]\([^)]*\)/g, "$1");
async function scrape(cfg: FirecrawlConfig, url: string) {
  // The same body as scrapePage(), but keeping the site's status code (scrapePage drops it).
  const res = await fetch(`${cfg.baseUrl}/v2/scrape`, {
    method: "POST",
    headers: { "content-type": "application/json", authorization: `Bearer ${cfg.apiKey}` },
    body: JSON.stringify({ url, formats: ["markdown"], onlyMainContent: true, timeout: 40_000, parsers: [{ type: "pdf", maxPages: PDF_PAGES }] }),
    signal: AbortSignal.timeout(70_000),
  });
  const j: any = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(`HTTP ${res.status} ${String(j?.error ?? "").slice(0, 150)}`);
  const m = j?.data?.metadata ?? {};
  return { text: strip(j?.data?.markdown ?? ""), status: (m.statusCode ?? null) as number | null, credits: (j?.creditsUsed ?? m.creditsUsed ?? m.numPages ?? 1) as number };
}
const quotes = (text: string, qs: string[]) => qs.filter((quote) => checkQuote({ pageText: text, quote }).found).length;

for (const [i, p] of pages.entries()) {
  const plain = p.group === "pdf" ? null : await ms(() => fetchAndCleanPage(p.url));
  const s = await ms(() => scrape(self, p.url));
  const c = cloudOk() ? await ms(() => scrape(cloud, p.url)) : null;
  if (c?.ok) cloudCredits += c.v.credits;
  log({
    kind: "page", group: p.group, url: p.url, quotes: p.quotes.length,
    plain: plain && { ok: plain.ok, chars: plain.ok ? plain.v.text.length : 0, found: plain.ok ? quotes(plain.v.text, p.quotes) : 0, ms: plain.ms, err: plain.ok ? null : plain.err },
    self: { ok: s.ok, status: s.ok ? s.v.status : null, chars: s.ok ? s.v.text.length : 0, found: s.ok ? quotes(s.v.text, p.quotes) : 0, ms: s.ms, err: s.ok ? null : s.err },
    cloud: c && { ok: c.ok, status: c.ok ? c.v.status : null, chars: c.ok ? c.v.text.length : 0, found: c.ok ? quotes(c.v.text, p.quotes) : 0, credits: c.ok ? c.v.credits : 0, ms: c.ms, err: c.ok ? null : c.err },
  });
  process.stdout.write(`\rpage ${i + 1}/${pages.length} cloud credits ${cloudCredits}`);
}
console.log(`\ndone. cloud credits used: ${cloudCredits}. rows: ${LOG}`);
