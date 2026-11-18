/**
 * Save chosen web results (champion records, owner 4 Nov 2026). Each line of <picks.tsv> is "url<TAB>agency canonical name<TAB>lang".
 * Each URL is opened in full through openAndSave (our fetch → Firecrawl → Wayback) with the agency as hint and read by the
 * reader, which only proposes. LinkedIn URLs are refused (the owner does LinkedIn by hand). One feed run for the batch.
 *   npx tsx --env-file=.env.local --import ./scripts/seed/real/register.mjs scripts/research/save-web-picks.mts <picks.tsv>
 * COUNTRY=<cc> (default be). FEED=<slug> (default people-voice) picks the research feed `research:<cc>:<slug>`; the feed is
 * created on first use (events research, owner 18 Nov 2026: FEED=events).
 */
import fs from "node:fs";
import { jobDb, sleep } from "@/modules/collectors/server/db";
import { openAndSave, type SaveContext } from "@/modules/collectors/server/save";
const [picksFile = ""] = process.argv.slice(2);
const db = jobDb();
const picks = fs.readFileSync(picksFile, "utf8").split("\n").map((l) => l.trim()).filter(Boolean).map((l) => l.split("\t"));
const CC = (process.env.COUNTRY ?? "be").toLowerCase();
const SLUG = process.env.FEED ?? "people-voice";
const FEED_URL = `research:${CC}:${SLUG}`;
let { data: feed } = await db.from("feed").select("id").eq("source_url", FEED_URL).maybeSingle();
if (!feed) {
  const made = await db.rpc("create_feed", {
    p_kind: "topic", p_lane: "news", p_name: `Research ${CC.toUpperCase()} · ${SLUG}`, p_country: CC.toUpperCase(), p_enabled: true,
    p_source_url: FEED_URL, p_cadence_days: 90, p_budget_run: 200, p_budget_month: 2000,
    p_note: "Market research source (owner decision 16): pages chosen by hand. [tier:strong]",
  });
  if (made.error || !made.data) throw new Error(`create_feed: ${made.error?.message ?? "no id"}`);
  feed = { id: made.data as string };
}
const begin = await db.rpc("feed_run_begin", { p_feed_id: feed!.id });
const runId = begin.data?.[0]?.run_id;
let saved = 0;
for (const [url = "", agency = "", lang = "nl"] of picks) {
  if (/linkedin\.com/i.test(url)) { console.log(`- SKIP LinkedIn: ${url}`); continue; }
  const { data: acc } = await db.from("account").select("id, canonical_name").eq("canonical_name", agency).maybeSingle();
  const ctx: SaveContext = { db, feedId: feed!.id, runId: runId ?? null, accountHintId: acc?.id ?? null, accountHintName: acc?.canonical_name ?? null, language: lang, country: CC === "xx" ? null : CC.toUpperCase(), // XX = worldwide/unknown: Firecrawl refuses "XX" (HTTP 400)
    tier: "strong", isPrimaryPublisher: false, judge: false, autoRead: process.env.AUTO_READ !== "0" };
  const o = await openAndSave(ctx, url).catch((e) => ({ kind: "failed" as const, reason: String(e) }));
  if (o.kind === "saved" && o.created) saved++;
  console.log(`- ${url}\n  ${o.kind}${"itemId" in o ? ` [${o.itemId}]` : ""}${"reason" in o ? `: ${o.reason}` : ""}${o.kind === "saved" ? ` · ${o.proposals} suggestions` : ""}`);
  await sleep(800);
}
if (runId) await db.rpc("feed_run_finish", { p_run_id: runId, p_status: "succeeded", p_rows_in: picks.length, p_rows_out: saved, p_strikes: 0, p_last_reasons: [] });
console.log({ picks: picks.length, saved });
