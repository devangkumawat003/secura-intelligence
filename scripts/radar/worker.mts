/**
 * The radar worker (owner decision 20, 12 Nov 2026): keeps every source running on its schedule.
 *
 *   npm run radar                                   all lanes, all countries, until Ctrl-C
 *   npm run radar -- --country BE                    one country
 *   npm run radar -- --lanes news,reading            some lanes (news · web · registers · reading · accepting · indexing)
 *   npm run radar -- --once --lanes news --limit 5   run the first 5 due feeds of each lane once, then stop
 *   npm run radar -- --no-upkeep                     skip creating / refreshing watches at start
 *   npm run radar -- --upkeep-now                    run upkeep at start even if it ran in the last 24 h
 *
 * Lanes run side by side, one feed at a time each:
 *   news       account watches (Google News), country news searches, newsroom feeds
 *   web        per-account web searches (Firecrawl)
 *   registers  TED, OCDS and FAA
 *   reading    the AI page reader over new pages (runExtractJob), so fetching never waits on the AI
 *   accepting  Auto-accept (owner decision 23, S-local-51): checked AI suggestions, names and MQLs accepted as the
 *              Auto-accept user every 10 minutes (runAutoAcceptJob; its switches and job lock apply), Keep / Undo per account
 *   indexing   the Researcher's search index (owner decision 22): new facts, accounts, contacts… every 10 minutes (saved pages only on request, owner 18 Nov 2026)
 * Which feeds are due, in what order and how many searches each runs come from collectors/server/radar.ts and
 * `rule_version 'radar'`. Every run goes through runFeed: switches, cooldown, lock, budgets and back-off apply.
 * Upkeep (watches for new accounts, refreshed template searches, TED feeds) runs at start and every 24 h.
 * A heartbeat row (job_run, job "radar") is written every 5 minutes. Ctrl-C finishes the current runs and stops.
 */
import { selectAll } from "@/shared/paging";
import { jobDb } from "@/modules/collectors/server/db";
import { applyRadarPace, laneWaitMs, loadRadarParams, radarDueLists, radarHeartbeat, runRadarFeed, type DueFeed, type RadarLane } from "@/modules/collectors/server/radar";
import { ensureAccountWatches, ensureCountryNewsFeeds, ensureRegisterFeeds, ensureSiteWatches } from "@/modules/collectors/server/watches";
import { TED_COUNTRIES } from "@/modules/collectors/rules/geography";
import { runAutoAcceptJob, runExtractJob } from "@/modules/extraction/server";
import { runSearchIndex } from "@/modules/search/server";
import { scoreAllAccountsJob } from "@/modules/accounts/server";
import type { RadarParams } from "@/modules/collectors/rules/radar";
import { postSlackAlert } from "@/shared/slack";

type Lane = RadarLane | "reading" | "accepting" | "indexing" | "scoring";
const ALL_LANES: Lane[] = ["news", "web", "registers", "reading", "accepting", "indexing", "scoring"];

function flag(name: string): string | null {
  const i = process.argv.indexOf(`--${name}`);
  if (i < 0) return null;
  const v = process.argv[i + 1];
  return v && !v.startsWith("--") ? v : "true";
}

const once = flag("once") === "true";
const country = flag("country")?.toUpperCase() ?? null;
const limit = flag("limit") ? Number(flag("limit")) : null;
const lanes = (flag("lanes")?.split(",").map((l) => l.trim()) ?? ALL_LANES).filter((l): l is Lane => (ALL_LANES as string[]).includes(l));
const upkeepOn = flag("no-upkeep") !== "true";
const upkeepNow = flag("upkeep-now") === "true";

const LIST_TTL_MS = 10 * 60_000;
const IDLE_MS = 60_000;
/** A feed lane with nothing due looks again after this long (each look reads the feed list). */
const EMPTY_MS = 5 * 60_000;
const HEARTBEAT_MS = 5 * 60_000;
const UPKEEP_MS = 24 * 60 * 60_000;

const db = jobDb();
let stopping = false;
const stats: Record<Lane, { runs: number; saved: number; failed: number }> = { news: { runs: 0, saved: 0, failed: 0 }, web: { runs: 0, saved: 0, failed: 0 }, registers: { runs: 0, saved: 0, failed: 0 }, reading: { runs: 0, saved: 0, failed: 0 }, accepting: { runs: 0, saved: 0, failed: 0 }, indexing: { runs: 0, saved: 0, failed: 0 }, scoring: { runs: 0, saved: 0, failed: 0 } };

const stamp = () => new Date().toISOString().slice(11, 19);
const log = (lane: string, msg: string) => console.log(`${stamp()} ${lane.padEnd(9)} ${msg}`);

// ---- Alerts (owner decision 25): the radar runs on one laptop, so a stall must be loud, not silent.
const ALERT_EVERY_MS = 6 * 60 * 60_000;
const STALL_MS = 6 * 60 * 60_000;
const startedAt = Date.now();
const lastAlert = new Map<string, number>();
/** Posts to Slack at most once every 6 hours per key; always logs. */
async function alert(key: string, text: string): Promise<void> {
  log("alert", text);
  const prev = lastAlert.get(key) ?? 0;
  if (Date.now() - prev < ALERT_EVERY_MS) return;
  lastAlert.set(key, Date.now());
  await postSlackAlert(`Radar: ${text}`);
}
let lastSavedAt = startedAt;
let lastReadAt = startedAt;

/** Sleeps, waking early when the worker is stopping. */
async function nap(ms: number): Promise<void> {
  const end = Date.now() + ms;
  while (!stopping && Date.now() < end) await new Promise((r) => setTimeout(r, Math.min(1000, end - Date.now())));
}

// One due-list build shared by the lanes, at most every 10 minutes (about 25 reads over 23,000 feeds).
let params: RadarParams;
let lists: { at: number; data: Promise<Record<RadarLane, DueFeed[]>> } | null = null;
function dueLists(force = false): Promise<Record<RadarLane, DueFeed[]>> {
  if (force || !lists || Date.now() - lists.at > LIST_TTL_MS) {
    lists = { at: Date.now(), data: (async () => {
      params = await loadRadarParams(db);
      applyRadarPace(params);
      return radarDueLists(params, { country }, db);
    })() };
  }
  return lists.data;
}

async function feedLane(lane: RadarLane): Promise<void> {
  let queue: DueFeed[] = [];
  let builtAt = 0;
  while (!stopping) {
    if (queue.length === 0 || Date.now() - builtAt > LIST_TTL_MS) {
      if (once && builtAt) break;
      // The first build is shared by the lanes; later ones are fresh, so feeds just run are no longer due.
      const all = await dueLists(builtAt > 0);
      queue = all[lane].slice(0, once && limit ? limit : undefined);
      builtAt = Date.now();
      if (queue.length === 0) {
        if (once) {
          log(lane, "nothing due");
          break;
        }
        await nap(EMPTY_MS);
        continue;
      }
      log(lane, `${queue.length} due${country ? ` in ${country}` : ""}`);
    }
    // A paused provider (after a 429) would only fail the next runs: wait for it, then carry on with the same queue.
    const wait = laneWaitMs(lane);
    if (wait > 0) {
      log(lane, `provider paused after a block, waiting ${Math.ceil(wait / 1000)} s`);
      await nap(wait);
      continue;
    }
    const item = queue.shift();
    if (!item) continue;
    try {
      const r = await runRadarFeed(item, params, db);
      stats[lane].runs += 1;
      stats[lane].saved += r.saved;
      if (r.saved > 0) lastSavedAt = Date.now();
      if (/no credits/i.test(r.message)) await alert("firecrawl-credits", "Firecrawl has no credits left; web searches are paused for an hour at a time.");
      if (r.status === "failed") stats[lane].failed += 1;
      log(lane, `${item.name} [${item.band}${item.maxQueries ? `, ${item.maxQueries} searches` : ""}] ${r.status === "skipped" ? `skipped: ${r.message}` : r.message}`);
    } catch (err) {
      stats[lane].failed += 1;
      log(lane, `${item.name}: ${err instanceof Error ? err.message : String(err)}`);
      await nap(30_000);
    }
  }
}

async function readingLane(): Promise<void> {
  let failedInARow = 0;
  while (!stopping) {
    try {
      const r = await runExtractJob({ trigger: "job" });
      if (r.outcome === "succeeded" || r.outcome === "failed") {
        stats.reading.runs += 1;
        stats.reading.saved += r.pages;
        if (r.outcome === "failed") stats.reading.failed += 1;
        log("reading", r.message);
        if (once) break;
        // A page read, or nothing waiting, both count as healthy.
        if (r.outcome === "succeeded" && (r.pages === 0 || r.pages > r.failures.length)) {
          lastReadAt = Date.now();
          failedInARow = 0;
        }
        // Every page in the job failed (the AI proxy down, the model refusing): wait instead of looping on them.
        if (r.outcome === "failed") {
          failedInARow += 1;
          if (failedInARow >= 3) await alert("reader-failing", `the AI reader failed ${failedInARow} jobs in a row (${r.failures[0] ?? r.message}). Is the AI proxy running?`);
          await nap(5 * IDLE_MS);
          continue;
        }
        if (r.pages === 0) await nap(IDLE_MS);
      } else {
        log("reading", `${r.outcome}: ${r.message}`);
        if (once) break;
        await nap(r.outcome === "already_running" ? IDLE_MS : 5 * IDLE_MS);
      }
    } catch (err) {
      log("reading", err instanceof Error ? err.message : String(err));
      if (once) break;
      await nap(IDLE_MS);
    }
  }
}

/** Auto-accept right after reading (owner decision 23): its own job lock and switches; every 10 minutes. */
async function acceptingLane(): Promise<void> {
  while (!stopping) {
    try {
      const r = await runAutoAcceptJob({ trigger: "job", country });
      if (r.outcome === "succeeded" || r.outcome === "failed") {
        stats.accepting.runs += 1;
        stats.accepting.saved += r.totals.facts + r.totals.names + r.totals.contacts + r.totals.jobChecks + r.totals.mqls;
        if (r.outcome === "failed") stats.accepting.failed += 1;
      }
      log("accepting", `${r.outcome}: ${r.message}`);
    } catch (err) {
      stats.accepting.failed += 1;
      log("accepting", err instanceof Error ? err.message : String(err));
    }
    if (once) break;
    await nap(10 * 60_000);
  }
}

/** Keeps the search index current (incremental; its own job lock, so a manual `npm run index` and this never overlap). */
async function indexingLane(): Promise<void> {
  while (!stopping) {
    try {
      const r = await runSearchIndex({});
      if (r.outcome === "succeeded" || r.outcome === "failed") {
        stats.indexing.runs += 1;
        stats.indexing.saved += r.indexed;
        if (r.outcome === "failed") stats.indexing.failed += 1;
      }
      if (r.outcome !== "succeeded" || r.indexed > 0) log("indexing", `${r.outcome}: ${r.message}`);
    } catch (err) {
      stats.indexing.failed += 1;
      log("indexing", err instanceof Error ? err.message : String(err));
    }
    if (once) break;
    await nap(10 * 60_000);
  }
}

/**
 * Owner decision 25: every account is re-scored (Fit + Intent) once a day, so new facts count and Intent fades as
 * signals age. Its own job lock (`account_scoring`); a person's "Re-check all scores" does the same.
 */
async function scoringLane(): Promise<void> {
  while (!stopping) {
    try {
      const { data } = await db.from("job_run").select("finished_at").eq("job", "account_scoring").eq("status", "succeeded").order("finished_at", { ascending: false }).limit(1).maybeSingle();
      const last = data?.finished_at ? new Date(data.finished_at).getTime() : 0;
      if (Date.now() - last >= UPKEEP_MS) {
        const begin = await db.rpc("job_begin", { p_job: "account_scoring", p_stale_minutes: 180 });
        const runId = begin.data?.[0]?.run_id;
        if (runId) {
          log("scoring", "scoring every account…");
          try {
            const r = await scoreAllAccountsJob(db);
            stats.scoring.runs += 1;
            stats.scoring.saved += r.checked;
            stats.scoring.failed += r.failed;
            const note = `${r.checked} scored, ${r.tierChanged} changed tier, ${r.failed} failed${r.failures.length ? ` (${r.failures.join(" | ")})` : ""}`;
            log("scoring", note);
            await db.rpc("job_finish", { p_run_id: runId, p_status: r.failed > 0 && r.failed === r.checked ? "failed" : "succeeded", p_rows_in: r.checked, p_rows_out: r.tierChanged, p_error: note });
          } catch (err) {
            const msg = err instanceof Error ? err.message : String(err);
            log("scoring", `failed: ${msg}`);
            await db.rpc("job_finish", { p_run_id: runId, p_status: "failed", p_error: msg });
            await alert("scoring", `account scoring failed: ${msg}`);
          }
        } else log("scoring", `not started (${begin.data?.[0]?.outcome ?? begin.error?.message ?? "no run"})`);
      }
    } catch (err) {
      log("scoring", err instanceof Error ? err.message : String(err));
    }
    if (once) break;
    await nap(60 * 60_000);
  }
}

async function upkeep(): Promise<void> {
  const begin = await db.rpc("job_begin", { p_job: "radar_upkeep", p_stale_minutes: 180 });
  const runId = begin.data?.[0]?.run_id;
  if (!runId) {
    log("upkeep", `not started (${begin.data?.[0]?.outcome ?? begin.error?.message ?? "no run"})`);
    return;
  }
  try {
    log("upkeep", "creating and refreshing watches…");
    const news = await ensureAccountWatches({ country });
    log("upkeep", `news watches: ${news.created} new, ${news.refreshed} refreshed, ${news.failed} failed (${news.agencies} accounts)`);
    const cn = await ensureCountryNewsFeeds({ country });
    log("upkeep", `country news: ${cn.feeds} country/language sets, ${cn.created} new, ${cn.failed} failed`);
    // Owner decision 25: a failure here is no longer swallowed. It is logged on the upkeep run and alerted.
    let webError: string | null = null;
    const web = await ensureSiteWatches({ country }).catch(async (e: unknown) => {
      webError = e instanceof Error ? e.message : String(e);
      await alert("web-watches", `web watches could not be created: ${webError}`);
      return { created: 0, refreshed: 0, failed: 0, agencies: 0 };
    });
    log("upkeep", `web watches: ${web.created} new, ${web.refreshed} refreshed, ${web.failed} failed`);
    const accounts = await selectAll((from, to) => db.from("account").select("country_code").is("merged_into_id", null).order("id").range(from, to), { what: "accounts" });
    const countries = [...new Set(accounts.map((a) => a.country_code).filter((c): c is string => !!c && TED_COUNTRIES.has(c)))].filter((c) => !country || c === country);
    const ted = await ensureRegisterFeeds(countries);
    log("upkeep", `TED feeds: ${ted} new (${countries.length} countries covered)`);
    await db.rpc("job_finish", { p_run_id: runId, p_status: "succeeded", p_rows_in: news.agencies, p_rows_out: news.created + web.created + ted, p_error: `news ${news.created} new/${news.failed} failed · web ${web.created} new/${web.failed} failed${webError ? ` (error: ${webError})` : ""} · TED ${ted} new` });
    lists = null;
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    log("upkeep", `failed: ${msg}`);
    await db.rpc("job_finish", { p_run_id: runId, p_status: "failed", p_error: msg });
  }
}

async function upkeepIfDue(): Promise<void> {
  const { data } = await db.from("job_run").select("finished_at").eq("job", "radar_upkeep").eq("status", "succeeded").order("finished_at", { ascending: false }).limit(1).maybeSingle();
  const last = data?.finished_at ? new Date(data.finished_at).getTime() : 0;
  if (Date.now() - last >= UPKEEP_MS) await upkeep();
}

async function upkeepLoop(): Promise<void> {
  while (!stopping) {
    await nap(60 * 60_000);
    if (!stopping) await upkeepIfDue().catch((e) => log("upkeep", e instanceof Error ? e.message : String(e)));
  }
}

async function heartbeatLoop(): Promise<void> {
  let prev = { runs: 0, saved: 0 };
  while (!stopping) {
    await nap(HEARTBEAT_MS);
    const runs = Object.values(stats).reduce((n, s) => n + s.runs, 0);
    const saved = Object.values(stats).reduce((n, s) => n + s.saved, 0);
    const note = (Object.keys(stats) as Lane[]).filter((l) => lanes.includes(l)).map((l) => `${l} ${stats[l].runs} runs/${stats[l].saved} ${l === "reading" ? "pages read" : l === "accepting" ? "accepted" : l === "indexing" ? "indexed" : l === "scoring" ? "scored" : "saved"}/${stats[l].failed} failed`).join(" · ");
    await radarHeartbeat({ runs: runs - prev.runs, saved: saved - prev.saved, note: `${country ? `${country} · ` : ""}${note}` }, db).catch((e) => log("radar", `heartbeat failed: ${e instanceof Error ? e.message : String(e)}`));
    prev = { runs, saved };
    const hours = (t: number) => Math.round((Date.now() - t) / 3_600_000);
    const collecting = lanes.some((l) => l === "news" || l === "web" || l === "registers");
    if (collecting && Date.now() - lastSavedAt > STALL_MS) await alert("no-pages-saved", `no page saved for ${hours(lastSavedAt)} hours.`);
    if (lanes.includes("reading") && Date.now() - lastReadAt > STALL_MS) await alert("no-pages-read", `no page read by the AI for ${hours(lastReadAt)} hours.`);
  }
}

process.on("SIGINT", () => {
  if (stopping) process.exit(1);
  stopping = true;
  console.log(`\n${stamp()} stopping after the current runs (Ctrl-C again to quit now)…`);
});

log("radar", `lanes ${lanes.join(", ")}${country ? ` · ${country}` : " · all countries"}${once ? " · once" : ""}`);
await radarHeartbeat({ runs: 0, saved: 0, note: `started: ${lanes.join(", ")}${country ? ` · ${country}` : ""}` }, db).catch(() => undefined);
if (upkeepOn) await (upkeepNow ? upkeep() : upkeepIfDue()).catch((e) => log("upkeep", e instanceof Error ? e.message : String(e)));
const work: Promise<void>[] = lanes.map((l) =>
  l === "reading" ? readingLane() : l === "accepting" ? acceptingLane() : l === "indexing" ? indexingLane() : l === "scoring" ? scoringLane() : feedLane(l),
);
if (!once) {
  work.push(heartbeatLoop());
  if (upkeepOn) work.push(upkeepLoop());
}
if (once) {
  await Promise.all(work);
  stopping = true;
} else {
  // The feed and reading lanes end only when stopping; then the heartbeat and upkeep loops wake and end too.
  await Promise.all(work);
}
const total = (Object.keys(stats) as Lane[]).filter((l) => lanes.includes(l)).map((l) => `${l}: ${stats[l].runs} runs, ${stats[l].saved} ${l === "reading" ? "pages read" : "pages saved"}, ${stats[l].failed} failed`).join(" · ");
await radarHeartbeat({ runs: 0, saved: 0, note: `stopped · ${total}` }, db).catch(() => undefined);
log("radar", `stopped · ${total}`);
process.exit(0);
