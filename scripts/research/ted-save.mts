/**
 * Save named TED notices (by publication number) from TED's own search API, rendered and recorded exactly like the
 * register lane (tedNoticeToPage → saveRendered; the reader proposes). For notices older than the register's window, or
 * when the notice page itself answers a bot check (HTTP 202). Text only from TED's fields.
 *   npx tsx --env-file=.env.local --import ./scripts/seed/real/register.mjs scripts/research/ted-save.mts <slug> <pub-number…>
 */
import { jobDb, sleep } from "@/modules/collectors/server/db";
import { saveRendered, type SaveContext } from "@/modules/collectors/server/save";
import { TED_FIELDS, TED_SEARCH_URL, tedNoticeToPage, tedResponseSchema } from "@/modules/collectors/rules/ted";
const db = jobDb();
const [slug, ...nums] = process.argv.slice(2);
const cc = (process.env.COUNTRY ?? "be").toLowerCase();
const { data: feed } = await db.from("feed").select("id").eq("source_url", `research:${cc}:${slug}`).single();
if (!feed) throw new Error(`No research source ${slug}`);
const begin = await db.rpc("feed_run_begin", { p_feed_id: feed.id });
const runId = begin.data?.[0]?.run_id ?? null;
const ctx: SaveContext = { db, feedId: feed.id, runId, accountHintId: null, accountHintName: null, language: "en", country: cc.toUpperCase(), tier: "primary", isPrimaryPublisher: true, judge: false, autoRead: process.env.AUTO_READ !== "0" };
let saved = 0;
for (const num of nums) {
  const res = await fetch(TED_SEARCH_URL, { method: "POST", headers: { "content-type": "application/json" }, body: JSON.stringify({ query: `publication-number=${num}`, fields: [...TED_FIELDS], limit: 1, scope: "ALL" }) });
  const parsed = tedResponseSchema.safeParse(await res.json());
  const page = parsed.success ? parsed.data.notices.map(tedNoticeToPage).find((p) => p) : null;
  if (!page) { console.log(`${num} → not found (HTTP ${res.status})`); continue; }
  const o = await saveRendered(ctx, page);
  if (o.kind === "saved" || o.kind === "known") saved++;
  console.log(`${num} → ${o.kind}${"itemId" in o ? ` [${o.itemId}]` : ""}${"reason" in o ? ` ${o.reason}` : ""} · ${page.title.slice(0, 100)}`);
  await sleep(1000);
}
if (runId) await db.rpc("feed_run_finish", { p_run_id: runId, p_status: "succeeded", p_rows_in: nums.length, p_rows_out: saved, p_strikes: 0, p_last_reasons: [] });
