/**
 * Major events batch 2 (23 Nov 2026): save JavaScript pages whose plain fetch returns a readable shell (Messe Frankfurt
 * exhibitor search, for example), so openAndSave never reaches its Firecrawl fallback. Same picks file as
 * save-web-picks.mts ("url<TAB>agency canonical name or empty<TAB>lang"). Each URL is rendered by Firecrawl with a wait
 * for the page's scripts (WAIT_MS, default 8000), cleaned the way scrapePage cleans it (images and link targets
 * dropped), and saved through the evidence module's saveRenderedWebSource, the save path openAndSave's own Firecrawl
 * fallback uses. The feed hit is recorded on the research feed. Text under 200 characters is not saved.
 *   FIRECRAWL_BASE_URL=http://127.0.0.1:3012 COUNTRY=<cc> FEED=events npx tsx --env-file=.env.local --import ./scripts/seed/real/register.mjs scripts/research/save-rendered-picks.mts <picks.tsv>
 */
import fs from "node:fs";
import { jobDb, sleep } from "@/modules/collectors/server/db";
import { saveRenderedWebSource } from "@/modules/evidence/server/pages/save-web";

const [picksFile = ""] = process.argv.slice(2);
if (!picksFile) throw new Error("usage: save-rendered-picks.mts <picks.tsv>");
const base = process.env.FIRECRAWL_BASE_URL;
if (!base) throw new Error("FIRECRAWL_BASE_URL is not set");
const WAIT = Number(process.env.WAIT_MS ?? 8000);
const db = jobDb();
const picks = fs.readFileSync(picksFile, "utf8").split("\n").map((l) => l.trim()).filter(Boolean).map((l) => l.split("\t"));
const CC = (process.env.COUNTRY ?? "be").toLowerCase();
const SLUG = process.env.FEED ?? "events";
const FEED_URL = `research:${CC}:${SLUG}`;
const { data: feed } = await db.from("feed").select("id").eq("source_url", FEED_URL).maybeSingle();
if (!feed) throw new Error(`no feed ${FEED_URL}: run save-web-picks.mts once for this country first`);
const begin = await db.rpc("feed_run_begin", { p_feed_id: feed.id });
const runId = begin.data?.[0]?.run_id;
let saved = 0;
for (const [url = "", , lang = "en"] of picks) {
  if (/linkedin\.com|facebook\.com/i.test(url)) { console.log(`- SKIP social: ${url}`); continue; }
  try {
    const res = await fetch(`${base.replace(/\/$/, "")}/v1/scrape`, {
      method: "POST",
      headers: { "Content-Type": "application/json", ...(process.env.FIRECRAWL_API_KEY ? { Authorization: `Bearer ${process.env.FIRECRAWL_API_KEY}` } : {}) },
      body: JSON.stringify({ url, formats: ["markdown"], waitFor: WAIT, timeout: 120_000 }),
      signal: AbortSignal.timeout(180_000),
    });
    const body = (await res.json()) as { success?: boolean; error?: string; data?: { markdown?: string; metadata?: Record<string, unknown> } };
    const md = body.data?.markdown ?? "";
    const text = md.replace(/!\[[^\]]*\]\([^)]*\)/g, "").replace(/\[([^\]]*)\]\([^)]*\)/g, "$1");
    if (!body.success || text.trim().length < 200) { console.log(`- ${url}\n  failed: ${body.error ?? `too little text (${text.trim().length})`}`); continue; }
    const m = body.data?.metadata ?? {};
    const status = typeof m.statusCode === "number" ? m.statusCode : null;
    if (status !== null && status >= 400) { console.log(`- ${url}\n  failed: HTTP ${status}`); continue; }
    const title = (typeof m.title === "string" && m.title) || url;
    const pub = (m.publishedTime ?? m["article:published_time"] ?? null) as string | null;
    const out = await saveRenderedWebSource({ db: db as never, url, title, publisher: null, publishDate: pub ? pub.slice(0, 10) : null, language: (typeof m.language === "string" ? m.language : null) ?? lang, text, tier: "strong", isPrimaryPublisher: false });
    if (!out.ok) { console.log(`- ${url}\n  failed: ${out.message}`); continue; }
    if (out.created) saved++;
    await db.rpc("record_feed_hit", { p_feed_id: feed.id, p_source_item_id: out.itemId, p_job_run_id: runId ?? undefined, p_word_sort: "maybe" });
    console.log(`- ${url}\n  saved [${out.itemId}] · ${text.length} chars${out.created ? "" : " (known)"}`);
  } catch (err) {
    console.log(`- ${url}\n  failed: ${err instanceof Error ? err.message.slice(0, 200) : String(err)}`);
  }
  await sleep(1000);
}
if (runId) await db.rpc("feed_run_finish", { p_run_id: runId, p_status: "succeeded", p_rows_in: picks.length, p_rows_out: saved, p_strikes: 0, p_last_reasons: [] });
console.log({ picks: picks.length, saved });
process.exit(0);
