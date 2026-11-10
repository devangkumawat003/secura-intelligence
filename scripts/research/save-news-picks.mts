/**
 * Save chosen Google News results (by exact headline) from a people-voice results file, each opened in full through
 * openAndSave (our fetch → Firecrawl → Wayback), with the person's agency as hint. One feed run for the batch.
 *   npx tsx --env-file=.env.local --import ./scripts/seed/real/register.mjs scripts/research/save-news-picks.mts <results.jsonl> <picks.txt>
 */
import fs from "node:fs";
import { jobDb, sleep } from "@/modules/collectors/server/db";
import { openAndSave, type SaveContext } from "@/modules/collectors/server/save";
import { resolveGoogleNewsLink } from "@/modules/collectors/server/google-news";
const [resFile = "", picksFile = ""] = process.argv.slice(2);
const db = jobDb();
const picks = fs.readFileSync(picksFile, "utf8").split("\n").map((l) => l.trim()).filter(Boolean);
const rows = fs.readFileSync(resFile, "utf8").split("\n").filter(Boolean).map((l) => JSON.parse(l));
const CC = (process.env.COUNTRY ?? "be").toLowerCase();
const { data: feed } = await db.from("feed").select("id").eq("source_url", `research:${CC}:people-voice`).single();
const begin = await db.rpc("feed_run_begin", { p_feed_id: feed!.id });
const runId = begin.data?.[0]?.run_id;
let saved = 0;
for (const pick of picks) {
  const r = rows.find((x) => x.items.some((i: { title: string }) => i.title.startsWith(pick)));
  const it = r?.items.find((i: { title: string }) => i.title.startsWith(pick));
  if (!r || !it) { console.log(`- NOT FOUND: ${pick}`); continue; }
  const { data: acc } = await db.from("account").select("id, canonical_name").eq("canonical_name", r.agency).maybeSingle();
  const ctx: SaveContext = { db, feedId: feed!.id, runId: runId ?? null, accountHintId: acc?.id ?? null, accountHintName: acc?.canonical_name ?? null, language: r.qlang === "en" ? "en" : r.lang, country: CC.toUpperCase(), tier: "strong", isPrimaryPublisher: false, judge: false, autoRead: process.env.AUTO_READ !== "0" };
  const url = await resolveGoogleNewsLink(it.link).catch(() => null);
  if (!url) { console.log(`- NO LINK: ${pick}`); continue; }
  const o = await openAndSave(ctx, url).catch((e) => ({ kind: "failed" as const, reason: String(e) }));
  if (o.kind === "saved" && o.created) saved++;
  console.log(`- [${r.name}] ${pick.slice(0, 70)}\n  ${o.kind}${"itemId" in o ? ` [${o.itemId}]` : ""}${"reason" in o ? `: ${o.reason}` : ""}${o.kind === "saved" ? ` · ${o.proposals} suggestions` : ""}`);
  await sleep(800);
}
if (runId) await db.rpc("feed_run_finish", { p_run_id: runId, p_status: "succeeded", p_rows_in: picks.length, p_rows_out: saved, p_strikes: 0, p_last_reasons: [] });
