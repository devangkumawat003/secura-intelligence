/**
 * Public PDFs (event programmes, press releases) when Firecrawl has no credits: download the PDF, extract its text with
 * pdftotext, and save it at the PDF's own address through saveRendered (the reader proposes). Text only from the file.
 *   [COUNTRY=no] npx tsx --env-file=.env.local --import ./scripts/seed/real/register.mjs scripts/research/pdf-save.mts <slug> <url…>
 *   COUNTRY defaults to be (the research feed research:<cc>:<slug>). ACCOUNT=<account id> ties every PDF to that account,
 *   the same as `sweep.sh save … --account`. PAGES=<n> reads n pages (default 30); PDF_LANG=<code> sets the language
 *   (otherwise guessed for be/no only). AUTO_READ=0 skips the reader. PDF_RAW=1 reads in text order (no -layout).
 */
import fs from "node:fs"; import { execFileSync } from "node:child_process";
import { jobDb, sleep } from "@/modules/collectors/server/db";
import { saveRendered, type SaveContext } from "@/modules/collectors/server/save";
const db = jobDb();
const [slug, ...urls] = process.argv.slice(2);
const cc = (process.env.COUNTRY ?? "be").toLowerCase();
const accountHintId = process.env.ACCOUNT || null;
const { data: feed } = await db.from("feed").select("id").eq("source_url", `research:${cc}:${slug}`).single();
const begin = await db.rpc("feed_run_begin", { p_feed_id: feed!.id });
const runId = begin.data?.[0]?.run_id ?? null;
const tmp = `${process.env.CLAUDE_JOB_DIR ?? "/tmp"}/tmp`; fs.mkdirSync(tmp, { recursive: true });
let saved = 0;
for (const url of urls) {
  try {
    const res = await fetch(url, { headers: { "user-agent": "Mozilla/5.0 SecuraIntelligence research" } });
    if (!res.ok) { console.log(`${url} → HTTP ${res.status}`); continue; }
    const buf = Buffer.from(await res.arrayBuffer());
    if (buf.subarray(0, 4).toString() !== "%PDF") { console.log(`${url} → not a PDF`); continue; }
    // One file per run and URL: parallel runs used to share p.pdf and save each other's text (6 Nov 2026).
    const f = `${tmp}/p-${process.pid}-${Date.now()}-${Math.random().toString(36).slice(2)}.pdf`; fs.writeFileSync(f, buf);
    // PDF_RAW=1 (major events batch 12, 23 Nov 2026): reading order instead of -layout, for floor plans whose stand names span lines.
    const raw = execFileSync("pdftotext", [...(process.env.PDF_RAW === "1" ? [] : ["-layout"]), "-l", process.env.PAGES ?? "30", f, "-"]).toString();
    fs.rmSync(f, { force: true });
    const text = raw.replace(/[ \t]+/g, " ").replace(/\n{3,}/g, "\n\n").trim();
    if (text.length < 200) { console.log(`${url} → no text (scanned?)`); continue; }
    const host = new URL(url).hostname.replace(/^www\./, "");
    const name = decodeURIComponent(url.split("/").pop() ?? "").replace(/\.pdf$/i, "").replace(/[_-]+/g, " ");
    const first = text.split("\n").map((l) => l.trim()).find((l) => l.length > 12) ?? name;
    const lang = process.env.PDF_LANG ? process.env.PDF_LANG : cc === "no" ? (/\b(og|ikke|ikkje|som|av)\b/.test(text.slice(0, 2000)) ? "no" : "en") : /\b(le|la|les|des|et)\b/.test(text.slice(0, 2000)) ? "fr" : /\b(de|het|en|van)\b/.test(text.slice(0, 2000)) ? "nl" : /\b(der|die|und)\b/.test(text.slice(0, 2000)) ? "de" : "en";
    const ctx: SaveContext = { db, feedId: feed!.id, runId, accountHintId, accountHintName: null, language: lang, country: cc.toUpperCase(), tier: "strong", isPrimaryPublisher: false, judge: false, autoRead: process.env.AUTO_READ !== "0" };
    const o = await saveRendered(ctx, { url, title: `${first.slice(0, 200)} (PDF)`, publisher: host, publishDate: null, language: lang, text });
    if (o.kind === "saved" && o.created) saved++;
    console.log(`${url} → ${o.kind}${o.kind === "saved" ? ` [${o.itemId}] ${o.proposals} suggestions` : " " + ("reason" in o ? o.reason : "")}`);
  } catch (e) { console.log(`${url} → error ${(e as Error).message}`); }
  await sleep(1000);
}
if (runId) await db.rpc("feed_run_finish", { p_run_id: runId, p_status: "succeeded", p_rows_in: urls.length, p_rows_out: saved, p_strikes: 0, p_last_reasons: [] });
