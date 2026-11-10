// One-off look-back for the market study: TED notices for Belgium since 1 Jan 2023 (drone words + CPV 35613000, the
// app's own query), saved through the register lane exactly like a scheduled sync, as one run of the BE TED feed.
import { jobDb } from "@/modules/collectors/server/db";
import { saveRendered, type SaveContext } from "@/modules/collectors/server/save";
import { tenderSearchTed } from "@/modules/collectors/server/ted";
const db = jobDb();
const feedId = "0ef036dc-4eef-4e25-970c-3da758d2bd37";
const begin = await db.rpc("feed_run_begin", { p_feed_id: feedId });
const runId = begin.data?.[0]?.run_id;
if (!runId) throw new Error(`no run: ${begin.error?.message ?? begin.data?.[0]?.outcome}`);
const res = await tenderSearchTed({ country: "BE", sinceYyyymmdd: "20250925", limit: 100 });
console.log("TED BE since 25 Sep 2025:", res.total, "notices; got", res.pages.length);
const ctx: SaveContext = { db, feedId, runId, accountHintId: null, accountHintName: null, language: "nl", country: "BE", tier: "primary", isPrimaryPublisher: true, judge: false, autoRead: true };
let saved = 0;
for (const p of res.pages) {
  const o = await saveRendered(ctx, p);
  if (o.kind === "saved" && o.created) saved++;
  console.log(`- ${p.publishDate ?? ""} ${p.buyer ?? ""} · ${p.title.slice(0, 110)} → ${o.kind}${o.kind === "saved" ? ` ${o.proposals} suggestions${o.parkedNames.length ? " parked: " + o.parkedNames.join(", ") : ""}` : ""}`);
}
await db.rpc("feed_run_finish", { p_run_id: runId, p_status: "succeeded", p_rows_in: res.pages.length, p_rows_out: saved, p_strikes: 0, p_last_reasons: [] });
