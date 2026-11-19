/**
 * Radar daily summary (owner, 18 Nov 2026: "keep the radar running", copied from Dock Radar's pass summary).
 * Read-only: what the radar did in the last N hours, and what looks wrong. Prints it and, when
 * SLACK_ALERT_WEBHOOK_URL is set, posts it to the alerts channel.
 *
 *   npm run radar:summary                 last 24 hours
 *   npm run radar:summary -- --hours 6
 *   npm run radar:summary -- --no-slack
 *   npm run radar:summary -- --hours 6 --warn-only   posts to Slack only when something looks wrong
 *
 * Run daily by launchd, and every 6 hours with --warn-only (owner decision 25) (scripts/radar/launchd, installed by scripts/radar/install-launchd.sh).
 */
import { selectAll } from "@/shared/paging";
import { postSlackAlert } from "@/shared/slack";
import { jobDb } from "@/modules/collectors/server/db";

function flag(name: string): string | null {
  const i = process.argv.indexOf(`--${name}`);
  if (i < 0) return null;
  const v = process.argv[i + 1];
  return v && !v.startsWith("--") ? v : "true";
}

const hours = Number(flag("hours") ?? 24);
const slack = flag("no-slack") !== "true";
const warnOnly = flag("warn-only") === "true";
const db = jobDb();
const since = new Date(Date.now() - hours * 3_600_000).toISOString();

async function counted(label: string, q: PromiseLike<{ count: number | null; error: { message: string } | null }>): Promise<number> {
  const { count: n, error } = await q;
  if (error) throw new Error(`${label}: ${error.message}`);
  return n ?? 0;
}
const head = { count: "exact", head: true } as const;

const tally = <T,>(rows: T[], key: (r: T) => string) => {
  const m = new Map<string, number>();
  for (const r of rows) m.set(key(r), (m.get(key(r)) ?? 0) + 1);
  return [...m].sort((a, b) => b[1] - a[1]);
};

const [heartbeat] = (await db.from("job_run").select("started_at, finished_at, error").eq("job", "radar").order("started_at", { ascending: false }).limit(1)).data ?? [];
const pages = await counted("source_item", db.from("source_item").select("id", head).gte("created_at", since));
const hits = await selectAll<{ feed_id: string }>((from, to) => db.from("feed_hit").select("feed_id").gte("found_at", since).order("id").range(from, to), { what: "hits", cap: 200_000 });
const feeds = await selectAll<{ id: string; lane: string; kind: string; name: string; enabled: boolean; last_run_at: string | null; failing_since: string | null; cooldown_until: string | null }>((from, to) =>
  db.from("feed").select("id, lane, kind, name, enabled, last_run_at, failing_since, cooldown_until").order("id").range(from, to),
{ what: "feeds", cap: 200_000 });
const feedById = new Map(feeds.map((f) => [f.id, f]));
const runs = await selectAll<{ status: string; stop_reason: string | null; feed_id: string | null }>((from, to) =>
  db.from("job_run").select("status, stop_reason, feed_id").not("feed_id", "is", null).gte("started_at", since).order("id").range(from, to),
);
const readRows = await selectAll((from, to) => db.from("ai_run").select("status, goal, params").eq("step", "reader").gte("started_at", since).order("id").range(from, to));
const reads = readRows.map((r) => ({ status: r.status, goal: r.goal, reason: r.params && typeof r.params === "object" && !Array.isArray(r.params) && typeof r.params.reason === "string" ? r.params.reason : null }));
const proposed = await counted("research_answer", db.from("research_answer").select("id", head).gte("created_at", since));
const waiting = await counted("research_answer", db.from("research_answer").select("id", head).eq("status", "proposed"));
const queue = await counted("v_ai_reader_queue", db.from("v_ai_reader_queue").select("source_item_id", head));

const now = Date.now();
const heartbeatMin = heartbeat ? Math.round((now - new Date(heartbeat.finished_at ?? heartbeat.started_at).getTime()) / 60_000) : null;
const enabled = feeds.filter((f) => f.enabled);
const failing = enabled.filter((f) => f.failing_since);
const cooling = enabled.filter((f) => f.cooldown_until && new Date(f.cooldown_until).getTime() > now);
const neverRun = enabled.filter((f) => !f.last_run_at);
const skips = reads.filter((r) => r.status === "skipped" && r.goal === "pre-read check");

const lines: string[] = [];
const warn: string[] = [];
if (heartbeatMin === null) warn.push("the radar has never written a heartbeat");
else if (heartbeatMin > 15) warn.push(`the radar's last heartbeat was ${heartbeatMin >= 120 ? `${Math.round(heartbeatMin / 60)} h` : `${heartbeatMin} min`} ago: it is not running`);
if (runs.length === 0) warn.push(`no source ran in the last ${hours} h`);
if (pages === 0) warn.push(`no page was saved in the last ${hours} h`);
if (queue > 0 && reads.filter((r) => r.status === "succeeded").length === 0) warn.push(`${queue} pages wait for the AI reader and none was read: is the AI proxy running?`);

lines.push(`Radar, last ${hours} h (${new Date().toISOString().slice(0, 16).replace("T", " ")} UTC)`);
if (warn.length) lines.push(...warn.map((w) => `⚠ ${w}`));
lines.push(`Pages saved: ${pages}`);
const byLane = tally(hits, (h) => { const f = feedById.get(h.feed_id); return f ? `${f.lane}/${f.kind}` : "unknown"; });
if (byLane.length) lines.push(`  found by: ${byLane.map(([k, n]) => `${k} ${n}`).join(" · ")}`);
const byStatus = tally(runs, (r) => (r.stop_reason ? `${r.status} (${r.stop_reason})` : r.status));
lines.push(`Source runs: ${runs.length}${byStatus.length ? ` (${byStatus.map(([k, n]) => `${k} ${n}`).join(" · ")})` : ""}`);
const readStatus = tally(reads.filter((r) => r.goal !== "pre-read check"), (r) => r.status);
lines.push(`AI reads: ${readStatus.map(([k, n]) => `${k} ${n}`).join(" · ") || "none"}`);
if (skips.length) lines.push(`  skipped before reading: ${tally(skips, (r) => r.reason ?? "other").map(([k, n]) => `${k} ${n}`).join(" · ")}`);
lines.push(`AI suggestions: ${proposed} new · ${waiting} waiting for review · ${queue} pages wait for the AI reader`);
lines.push(`Sources switched on: ${enabled.length} · failing ${failing.length} · cooling down ${cooling.length} · never run ${neverRun.length}`);
if (failing.length) lines.push(`  failing: ${failing.slice(0, 8).map((f) => f.name).join("; ")}${failing.length > 8 ? ` and ${failing.length - 8} more` : ""}`);

const text = lines.join("\n");
console.log(text);
if (slack && (!warnOnly || warn.length > 0) && (await postSlackAlert(text))) console.log("(posted to Slack)");
