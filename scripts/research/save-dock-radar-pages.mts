/**
 * Save the pages Dock Radar's database holds for our accounts that we have not saved yet (owner, 22 Nov 2026: "yes to
 * all … start loading them"): dock proof pages, drone tender notices, waiver PDFs and news articles. Each line of
 * <pages.tsv> is "kind<TAB>url<TAB>account id<TAB>country<TAB>lang<TAB>account name<TAB>segment".
 * Web pages go through openAndSave (our fetch → Firecrawl → Wayback), PDFs are read in full with pdftotext and saved at
 * their own address (as kundli-dr.mts pdf). The account is the hint; the reader only proposes, a person or the
 * Auto-accept job decides. One research feed per country: `research:<cc>:dock-radar`.
 *   npx tsx --env-file=.env.local --import ./scripts/seed/real/register.mjs scripts/research/save-dock-radar-pages.mts <pages.tsv>
 * AUTO_READ=0 saves without reading (the radar's reading lane reads them later).
 */
import fs from "node:fs";
import os from "node:os";
import { execFileSync } from "node:child_process";
import { jobDb, sleep } from "@/modules/collectors/server/db";
import { openAndSave, saveRendered, type SaveContext, type SaveOutcome } from "@/modules/collectors/server/save";

const [file = ""] = process.argv.slice(2);
if (!file) throw new Error("usage: save-dock-radar-pages.mts <pages.tsv>");
const db = jobDb();
const lines = fs.readFileSync(file, "utf8").split("\n").map((l) => l.trim()).filter(Boolean).map((l) => l.split("\t"));

const feeds = new Map<string, { feedId: string; runId: string | null; rows: number; saved: number }>();
async function feedFor(cc: string) {
  const key = cc.toLowerCase();
  const have = feeds.get(key);
  if (have) return have;
  const src = `research:${key}:dock-radar`;
  const found = await db.from("feed").select("id").eq("source_url", src).maybeSingle();
  if (found.error) throw found.error;
  let feed = found.data;
  if (!feed) {
    const made = await db.rpc("create_feed", {
      p_kind: "topic", p_lane: "news", p_name: `Research ${cc.toUpperCase()} · dock-radar`, p_country: key === "xx" ? undefined : cc.toUpperCase(), p_enabled: true,
      p_source_url: src, p_cadence_days: 90, p_budget_run: 200, p_budget_month: 2000,
      p_note: "Pages Dock Radar's database cites for our accounts (owner, 22 Nov 2026). Saved once by hand. [tier:strong]",
    });
    if (made.error || !made.data) throw new Error(`create_feed: ${made.error?.message ?? "no id"}`);
    feed = { id: made.data as string };
  }
  const begin = await db.rpc("feed_run_begin", { p_feed_id: feed.id });
  if (begin.error) throw begin.error;
  const f = { feedId: feed.id, runId: (begin.data?.[0]?.run_id as string | undefined) ?? null, rows: 0, saved: 0 };
  feeds.set(key, f);
  return f;
}

async function savePdf(ctx: SaveContext, url: string): Promise<SaveOutcome> {
  const res = await fetch(url, { headers: { "user-agent": "Mozilla/5.0 SecuraIntelligence research" } });
  if (!res.ok) return { kind: "failed", reason: `HTTP ${res.status}` } as SaveOutcome;
  const buf = Buffer.from(await res.arrayBuffer());
  if (buf.subarray(0, 4).toString() !== "%PDF") return openAndSave(ctx, url); // not a PDF after all: the normal path
  const f = `${os.tmpdir()}/dr-${process.pid}-${Date.now()}.pdf`;
  fs.writeFileSync(f, buf);
  let raw = "";
  try { raw = execFileSync("pdftotext", ["-layout", f, "-"], { maxBuffer: 256 * 1024 * 1024 }).toString(); } finally { fs.rmSync(f, { force: true }); }
  const text = raw.replace(/[ \t]+/g, " ").replace(/\n{3,}/g, "\n\n").trim();
  if (text.length < 200) return { kind: "failed", reason: "no text in the PDF (scanned?)" } as SaveOutcome;
  const pages = (raw.match(/\f/g) ?? []).length + 1;
  const host = new URL(url).hostname.replace(/^www\./, "");
  const first = text.split("\n").map((l) => l.trim()).find((l) => l.length > 12) ?? host;
  return saveRendered(ctx, { url, title: `${first.slice(0, 200)} (PDF, all ${pages} pages)`, publisher: host, publishDate: null, language: ctx.language, text });
}

const tally: Record<string, number> = {};
for (const [kind = "", url = "", accountId = "", cc = "XX", lang = "en", name = ""] of lines) {
  if (/linkedin\.com/i.test(url)) { console.log(`- SKIP LinkedIn: ${url}`); continue; }
  const f = await feedFor(cc);
  f.rows++;
  const ctx: SaveContext = {
    db, feedId: f.feedId, runId: f.runId, accountHintId: accountId || null, accountHintName: name || null, language: lang,
    country: cc.toUpperCase() === "XX" ? null : cc.toUpperCase(), tier: "strong", isPrimaryPublisher: false, judge: false,
    autoRead: process.env.AUTO_READ !== "0",
  };
  const isPdf = /\.pdf($|\?)/i.test(url);
  // A hung fetch or render must not stop the batch (22 Nov 2026: one page hung for 14 minutes): 4 minutes per page.
  const limit = new Promise<SaveOutcome>((resolve) => setTimeout(() => resolve({ kind: "failed", reason: "timed out after 4 minutes" }), 4 * 60 * 1000));
  const o: SaveOutcome = await Promise.race([(isPdf ? savePdf(ctx, url) : openAndSave(ctx, url)).catch((e) => ({ kind: "failed", reason: String(e) }) as SaveOutcome), limit]);
  if (o.kind === "saved" && o.created) f.saved++;
  tally[`${kind}:${o.kind}`] = (tally[`${kind}:${o.kind}`] ?? 0) + 1;
  console.log(`- [${kind}] ${name} · ${url}\n  ${o.kind}${"itemId" in o ? ` [${o.itemId}]` : ""}${"reason" in o ? `: ${o.reason}` : ""}${o.kind === "saved" ? ` · ${o.proposals} suggestions` : ""}`);
  await sleep(800);
}
for (const f of feeds.values()) {
  if (!f.runId) continue;
  const fin = await db.rpc("feed_run_finish", { p_run_id: f.runId, p_status: "succeeded", p_rows_in: f.rows, p_rows_out: f.saved, p_strikes: 0, p_last_reasons: [] });
  if (fin.error) console.log(`feed run not closed: ${fin.error.message}`);
}
console.log(tally);
process.exit(0);
