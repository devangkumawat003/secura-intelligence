import "server-only";
import { z } from "zod";
import { nextBackoffState, type BackoffRun, type BackoffState } from "../rules/backoff";
import { isNewsCapped, mergeNewsItems, NEWS_MAX_SLICES, newsItemsToOpen, newsSince, newsWindowQueries, parseFeedItems } from "../rules/google-news";
import { keywordsFor } from "../rules/keywords";
import { sinceDate } from "../rules/ted";
import { OCDS_MAX_LOOKBACK_DAYS, ocdsConfigSchema } from "../rules/ocds";
import { faaConfigSchema } from "../rules/faa";
import { isSuddenDrop } from "../rules/health";
import { FEED_KINDS, FEED_LANES, type StopReason } from "../rules/vocab";
import { jobDb, sleep, type Db } from "./db";
import { IndexError, newsSearch, resolveGoogleNewsLink } from "./google-news";
import { openAndSave, saveRendered, type SaveContext, type SaveOutcome } from "./save";
import { tenderSearchTed } from "./ted";
import { firecrawlConfig, newsSearchFirecrawl, webSearch } from "./firecrawl";
import { isPaused } from "./limiter";
import type { RssItem } from "../rules/google-news";
import { tenderSearchOcds } from "./ocds";
import { waiverSearchFaa } from "./faa";
import { DEFAULT_OPERATOR_CLASSES, operatorClassesSchema, type OperatorClasses } from "@/modules/waivers";
import { permitListConfigSchema } from "../rules/permit-list";
import { boampConfigSchema } from "../rules/boamp";
import { isCasePlanetUrl } from "../rules/case-planet";
import { FEED_MAX_PAGES, needsOlderPage, nextFeedPageUrl } from "../rules/feed-pages";
import { permitListSearch } from "./permit-list";
import { tenderSearchBoamp } from "./boamp";
import { casePlanetSearch } from "./case-planet";
import { fetchSourceText } from "./source-fetch";

/**
 * One feed run (design › The flow): switches, cooldown and lock in
 * feed_run_begin; ask the index; drop known pages and Never-blocked sites;
 * open_and_save within the budget; word sort + readable + judge per page;
 * finish with counts, cost, stop reason and the back-off state. A run where
 * the index itself failed is `failed`, never "succeeded with zero".
 */
const feedRow = z.object({
  id: z.uuid(),
  kind: z.enum(FEED_KINDS),
  lane: z.enum(FEED_LANES),
  name: z.string(),
  account_id: z.uuid().nullable(),
  source_url: z.string().nullable(),
  language: z.string().nullable(),
  country: z.string().nullable(),
  budget_run: z.number().int(),
  budget_month: z.number().int(),
  strikes: z.number().int(),
  cooldown_until: z.string().nullable(),
  failing_since: z.string().nullable(),
  last_alert_at: z.string().nullable(),
  last_reasons: z.array(z.string()),
  last_run_at: z.string().nullable(),
  adapter: z.string().nullable(),
  authority: z.string().nullable(),
  config: z.unknown(),
  trust: z.enum(["primary", "strong", "weak"]).catch("strong"),
});
type FeedRow = z.infer<typeof feedRow>;

export type FeedRunResult = {
  feedId: string;
  outcome: "started" | "disabled" | "cooldown" | "already_running" | "failed";
  status: "succeeded" | "failed" | "skipped";
  message: string;
  found: number;
  saved: number;
  known: number;
  refused: number;
  unreadable: number;
  noise: number;
  proposals: number;
  failures: string[];
  stopReason: StopReason | null;
  costUsd: number;
  alert: string | null;
};

const PAGE_GAP_MS = 700;

/**
 * Options from the radar worker (owner decision 20): how many of the feed's searches run (its priority band), how
 * many web results a site search reads, and whether pages are read by the AI at save time (the worker reads them in
 * its own lane instead, so fetching never waits on the AI).
 */
export type RunFeedOptions = { maxQueries?: number | null; webResults?: number; autoRead?: boolean; newsItemsPerQuery?: number; firstRunDays?: number };

export async function runFeed(feedId: string, trigger: "job" | "ui", db: Db = jobDb(), opts: RunFeedOptions = {}): Promise<FeedRunResult> {
  const base = { feedId, found: 0, saved: 0, known: 0, refused: 0, unreadable: 0, noise: 0, proposals: 0, failures: [] as string[], stopReason: null as StopReason | null, costUsd: 0, alert: null as string | null };
  const begin = await db.rpc("feed_run_begin", { p_feed_id: feedId });
  const claim = begin.data?.[0];
  if (begin.error || !claim) return { ...base, outcome: "failed", status: "failed", message: `Could not start: ${begin.error?.message ?? "no claim"}` };
  if (claim.outcome === "already_running") return { ...base, outcome: "already_running", status: "skipped", message: "This feed is already running." };
  if (claim.outcome === "disabled") return { ...base, outcome: "disabled", status: "skipped", message: "Switched off (the feed, its lane, or all feeds).", stopReason: "switch_off" };
  if (claim.outcome === "cooldown") return { ...base, outcome: "cooldown", status: "skipped", message: "Cooling down after a block; the run was skipped.", stopReason: "cooldown" };
  const runId = claim.run_id;
  if (!runId) return { ...base, outcome: "failed", status: "failed", message: "Could not start: no run id." };

  const { data: fr, error: fe } = await db.from("feed").select("id, kind, lane, name, account_id, source_url, language, country, budget_run, budget_month, strikes, cooldown_until, failing_since, last_alert_at, last_reasons, last_run_at, adapter, authority, config, trust").eq("id", feedId).single();
  if (fe || !fr) {
    await db.rpc("feed_run_finish", { p_run_id: runId, p_status: "failed", p_error: fe?.message ?? "feed not found", p_stop_reason: "error" });
    return { ...base, outcome: "failed", status: "failed", message: fe?.message ?? "feed not found" };
  }
  const feed = feedRow.parse(fr);
  const state: BackoffState = { strikes: feed.strikes, cooldownUntil: feed.cooldown_until, failingSince: feed.failing_since, lastAlertAt: feed.last_alert_at, lastReasons: feed.last_reasons };

  const hardFailures: string[] = [];
  /** True when the run stopped on our own Google News / Firecrawl quota (every caller blocked), not on this source. */
  let providerLimit = false;
  const counts = { ...base };
  try {
    // Monthly budget: pages found by this feed this month.
    const monthStart = new Date();
    monthStart.setUTCDate(1);
    monthStart.setUTCHours(0, 0, 0, 0);
    const { count: monthCount } = await db.from("feed_hit").select("id", { count: "exact", head: true }).eq("feed_id", feedId).gte("found_at", monthStart.toISOString());
    let monthLeft = feed.budget_month - (monthCount ?? 0);
    let runLeft = feed.budget_run;
    if (monthLeft <= 0) {
      counts.stopReason = "budget";
    } else {
      const ctx = { ...(await saveContext(db, feed, runId, trigger)), ...(opts.autoRead === undefined ? {} : { autoRead: opts.autoRead }) };
      const onOutcome = (o: SaveOutcome) => {
        if (o.kind === "saved" && o.registerError) counts.failures.push(o.registerError);
        if (o.kind === "saved" && !o.created) counts.known += 1;
        else if (o.kind === "saved") {
          counts.saved += 1;
          counts.costUsd += o.costUsd;
          counts.proposals += o.proposals;
          if (!o.readable) counts.unreadable += 1;
          if (o.wordSort === "noise") counts.noise += 1;
          runLeft -= 1;
          monthLeft -= 1;
        } else if (o.kind === "known") counts.known += 1;
        else if (o.kind === "refused") counts.refused += 1;
        else counts.failures.push(o.reason);
      };
      const capped = () => {
        if (runLeft <= 0) counts.stopReason = "pages_cap";
        else if (monthLeft <= 0) counts.stopReason = "budget";
        return counts.stopReason !== null;
      };

      const daysSinceLastRun = feed.last_run_at ? Math.max(1, Math.ceil((Date.now() - new Date(feed.last_run_at).getTime()) / 86_400_000)) + 1 : 90;
      if (feed.kind === "register" && (feed.adapter === "ted" || feed.adapter === null)) {
        const res = await tenderSearchTed({ country: feed.country, sinceYyyymmdd: sinceDate(daysSinceLastRun), limit: Math.min(feed.budget_run, 100) });
        counts.found = res.pages.length;
        for (const page of res.pages) {
          if (capped()) break;
          onOutcome(await saveRendered(ctx, page));
        }
      } else if (feed.kind === "register" && feed.adapter === "ocds") {
        // Any Open Contracting portal (S-local-20): the register row's config says where and what.
        const cfg = ocdsConfigSchema.safeParse(feed.config);
        if (!cfg.success) throw new IndexError(0, `This register's settings are incomplete: ${cfg.error.issues[0]?.message ?? "check the address and notice link"}.`);
        const res = await tenderSearchOcds(cfg.data, feed.authority ?? feed.name, new Date(Date.now() - Math.min(daysSinceLastRun, OCDS_MAX_LOOKBACK_DAYS) * 86_400_000));
        counts.found = res.pages.length;
        if (res.unreadable) counts.failures.push(`${res.unreadable} of ${res.scanned} releases were not in the expected shape and were skipped; check the adapter`);
        if (res.capped) counts.failures.push(`read ${res.scanned} releases and stopped at ${cfg.data.maxRequests} requests before reaching today; raise "maxRequests" for this register or run it more often`);
        for (const page of res.pages) {
          if (capped()) break;
          const record = page.fields ? { kind: "tender" as const, register: cfg.data.register, fields: page.fields } : null;
          onOutcome(await saveRendered(ctx, { ...page, record }));
        }
      } else if (feed.kind === "register" && feed.adapter === "faa_part107") {
        // P9d: the FAA's Part 107 waivers list; only public-safety operators are kept (operator_classes).
        const classes = await operatorClasses(db);
        const cfg = faaConfigSchema.parse(feed.config ?? {});
        const res = await waiverSearchFaa({
          since: new Date(Date.now() - Math.min(daysSinceLastRun, cfg.firstRunDays) * 86_400_000).toISOString().slice(0, 10),
          maxPages: cfg.maxPages,
          maxCertificates: Math.min(feed.budget_run, runLeft, monthLeft),
          classes,
          listUrl: feed.source_url && /^https:\/\/www\.faa\.gov\//.test(feed.source_url) ? feed.source_url : undefined,
        });
        counts.found = res.publicSafety;
        counts.failures.push(...res.failures);
        if (res.unreadable) counts.failures.push(`${res.unreadable} rows of the FAA list were not in the expected shape and were skipped; check the adapter`);
        if (!res.reachedSince) counts.failures.push(`read ${cfg.maxPages} list pages (${res.scanned} waivers) before reaching the last sync; raise "maxPages" or sync more often`);
        for (const page of res.pages) {
          if (capped()) break;
          onOutcome(await saveRendered(ctx, page));
        }
      } else if (feed.kind === "register" && feed.adapter === "list_page") {
        // A regulator's published operator list (18 Nov 2026): ENAC, ILT, CASA. Public-safety operators and dock rows only.
        const cfg = permitListConfigSchema.safeParse(feed.config);
        if (!cfg.success) throw new IndexError(0, `This list's settings are incomplete: ${cfg.error.issues[0]?.path.join(".") ?? ""} ${cfg.error.issues[0]?.message ?? ""}`.trim());
        if (!feed.source_url) throw new IndexError(0, "This list has no address.");
        const res = await permitListSearch(db, feed.source_url, cfg.data, { classes: await operatorClasses(db), country: feed.country });
        counts.found = res.pages.length;
        counts.costUsd += res.costUsd;
        if (res.unreadable) counts.failures.push(`${res.unreadable} of ${res.scanned} rows of the list were not in the expected shape and were skipped; check the adapter`);
        for (const page of res.pages) {
          if (capped()) break;
          onOutcome(await saveRendered(ctx, page));
        }
      } else if (feed.kind === "register" && feed.adapter === "boamp") {
        // France's BOAMP (S-local-52 adds the adapter value): drone notices since the last sync.
        const cfg = boampConfigSchema.safeParse(feed.config ?? {});
        if (!cfg.success) throw new IndexError(0, `This register's settings are incomplete: ${cfg.error.issues[0]?.message ?? ""}`);
        const res = await tenderSearchBoamp(cfg.data, new Date(Date.now() - Math.min(daysSinceLastRun, 90) * 86_400_000));
        counts.found = res.pages.length;
        if (res.unreadable) counts.failures.push(`${res.unreadable} of ${res.scanned} BOAMP notices were not in the expected shape and were skipped; check the adapter`);
        if (res.capped) counts.failures.push(`read ${res.scanned} notices and stopped at ${cfg.data.maxRequests} requests; raise "maxRequests" or sync more often`);
        for (const page of res.pages) {
          if (capped()) break;
          onOutcome(await saveRendered(ctx, { ...page, record: { kind: "tender", register: cfg.data.register, fields: page.fields, titleLanguage: "fra" } }));
        }
      } else if (feed.kind === "register" && feed.adapter !== "rss_atom") {
        throw new IndexError(0, `The ${feed.adapter} connector is not built yet.`);
      } else if (feed.kind === "feed_url" && isCasePlanetUrl(feed.source_url)) {
        // DJI FlightHub Case Planet (18 Nov 2026): every international case as a page; China cases counted only.
        const res = await casePlanetSearch(db, feed.source_url ?? "");
        counts.found = res.pages.length;
        counts.costUsd += res.costUsd;
        if (res.chinaCount) counts.failures.push(`${res.chinaCount} China cases counted, not saved (out of scope)`);
        for (const page of res.pages) {
          if (capped()) break;
          onOutcome(await saveRendered(ctx, page));
        }
      } else if (feed.kind === "feed_url" || feed.kind === "register") {
        // A newsroom or a register's RSS / Atom feed: pages only; the reader proposes the tender fields.
        if (!feed.source_url) throw new IndexError(0, "This newsroom feed has no address.");
        // Our own fetch, else Firecrawl for a site that refuses this host (uasweekly.com, 18 Nov 2026).
        const first = await fetchSourceText(db, feed.source_url);
        counts.costUsd += first.costUsd;
        const all = parseFeedItems(first.text);
        // A WordPress feed holds 10-30 items: read older pages while they are still newer than the last run.
        const since = newsSince(feed.last_run_at, new Date(), 30);
        let added = all.length;
        let lastPage = all;
        for (let n = 2; n <= FEED_MAX_PAGES && needsOlderPage(lastPage, added, since); n++) {
          const next = nextFeedPageUrl(feed.source_url, n);
          if (!next) break;
          await sleep(1_000);
          let older: RssItem[];
          try {
            const r = await fetchSourceText(db, next, { via: first.via });
            counts.costUsd += r.costUsd;
            older = parseFeedItems(r.text);
          } catch (err) {
            counts.failures.push(`could not read page ${n} of the feed: ${err instanceof Error ? err.message : String(err)}`);
            break;
          }
          const links = new Set(all.map((it) => it.link));
          const fresh = older.filter((it) => !links.has(it.link));
          all.push(...fresh);
          added = fresh.length;
          lastPage = older;
        }
        // A newsroom feed with words (feed_query rows, e.g. "drone", "dronebox") keeps only items whose title has one
        // (owner decision 16): a whole newspaper's feed is otherwise mostly noise. Every kept item is opened in full.
        // The words come from the feed's queries, else from a "[title words: a, b]" marker in its note (a job cannot set
        // queries: set_feed_queries is a person's action), so the filter is visible wherever the feed is shown.
        const [{ data: wq }, { data: fn }] = await Promise.all([
          db.from("feed_query").select("query").eq("feed_id", feedId).is("retired_at", null),
          db.from("feed").select("note, name, language").eq("id", feedId).maybeSingle(),
        ]);
        const fromQueries = (wq ?? []).map((w) => w.query.trim().toLowerCase()).filter(Boolean);
        const fromNote = titleWordsFromNote(fn?.note ?? null);
        // A feed named "Newsroom: …" (a whole newspaper) falls back to the native drone words of its language.
        const newsroom = /^Newsroom:/.test(fn?.name ?? "") ? [...keywordsFor(fn?.language ?? "en").drone, "drone"].map((w) => w.toLowerCase()) : [];
        const words = fromQueries.length ? fromQueries : fromNote.length ? fromNote : newsroom;
        const items = words.length ? all.filter((it) => words.some((w) => it.title.toLowerCase().includes(w))) : all;
        counts.found = items.length;
        for (const it of items) {
          if (capped()) break;
          onOutcome(await openAndSave(ctx, it.link));
          await sleep(PAGE_GAP_MS);
        }
      } else if (feed.kind === "site") {
        // Web search per account (owner decision 20): Firecrawl, a few results per search, each opened and saved.
        const fc = firecrawlConfig();
        if (!fc) throw new IndexError(0, "FIRECRAWL_API_KEY is not set, so web searches cannot run.");
        const { data: sw } = await db.from("job_switch").select("enabled").eq("job", "firecrawl").maybeSingle();
        if (sw?.enabled === false) {
          counts.stopReason = "switch_off";
        } else {
          const queries = await feedQueries(db, feedId, opts.maxQueries);
          for (const q of queries) {
            if (capped()) break;
            // Repeat runs ask for the past month only, so the same top results are not fetched again (owner decision 25).
            const res = await webSearch(fc, { query: q.query, lang: q.language ?? feed.language ?? "en", country: q.country ?? feed.country, limit: opts.webResults ?? 5, ...(feed.last_run_at ? { recent: "month" as const } : {}) });
            counts.found += res.results.length;
            counts.costUsd += res.costUsd;
            for (const r of res.results) {
              if (capped()) break;
              onOutcome(await openAndSave(ctx, r.url));
            }
          }
        }
      } else {
        // account_watch, topic: Google News RSS per query. When Google blocks us (429 / 503) or is paused after a
        // block, the rest of the feed's searches go to Firecrawl news (owner, 12 Nov 2026): the run carries on and
        // the feed is not struck for a block it routed around. Without Firecrawl the block fails the run as before.
        const queries = await feedQueries(db, feedId, opts.maxQueries);
        const seen = new Set<string>();
        const fc = firecrawlConfig();
        const fcOn = fc ? (await db.from("job_switch").select("enabled").eq("job", "firecrawl").maybeSingle()).data?.enabled !== false : false;
        let viaFirecrawl = false;
        const switchToFirecrawl = (why: string) => {
          if (viaFirecrawl) return;
          viaFirecrawl = true;
          counts.failures.push(`searched through Firecrawl news: ${why}`);
        };
        for (const q of queries) {
          if (capped()) break;
          if (!viaFirecrawl && fcOn && isPaused("google")) switchToFirecrawl("Google News is paused after a block");
          let all: RssItem[] | null = null;
          if (!viaFirecrawl) {
            try {
              all = await newsSearch(q.query, q.language ?? feed.language ?? "en", q.country ?? feed.country);
            } catch (err) {
              if (!(fc && fcOn && isGoogleBlock(err))) throw err;
              switchToFirecrawl(err instanceof Error ? err.message : String(err));
            }
          }
          // A capped Google search loses new stories (rules/google-news.ts › newsWindowQueries): ask again for this run's window.
          if (all !== null && !viaFirecrawl && isNewsCapped(all.length)) {
            const since = newsSince(feed.last_run_at, new Date(), opts.firstRunDays ?? 365);
            const wide = await widenCappedSearch(q.query, q.language ?? feed.language ?? "en", q.country ?? feed.country, all, since);
            all = wide.items;
            if (wide.stillCapped) counts.failures.push(`a search still returned Google's 100-item cap when split by date; some stories may be missing: ${q.query}`);
            if (wide.error) {
              if (fc && fcOn && isGoogleBlock(wide.error)) switchToFirecrawl(wide.error instanceof Error ? wide.error.message : String(wide.error));
              else counts.failures.push(`could not widen a capped search: ${wide.error instanceof Error ? wide.error.message : String(wide.error)}`);
            }
          }
          if (all === null && fc) {
            const r = await newsSearchFirecrawl(fc, { query: q.query, country: q.country ?? feed.country, limit: opts.newsItemsPerQuery ?? 10 });
            counts.costUsd += r.costUsd;
            all = r.items;
          }
          if (all === null) continue;
          // The radar opens only what is new since the last run (each link costs two Google calls to decode).
          // Owner decision 25: links another search of this run already opened do not take one of the N slots.
          const fresh = all.filter((it) => !seen.has(it.link));
          const items = opts.newsItemsPerQuery ? newsItemsToOpen(fresh, { lastRunAt: feed.last_run_at, now: new Date(), max: opts.newsItemsPerQuery, firstRunDays: opts.firstRunDays ?? 365 }) : fresh;
          counts.found += items.length;
          for (const it of items) {
            if (capped()) break;
            if (seen.has(it.link)) continue;
            seen.add(it.link);
            let url: string | null;
            try {
              url = await resolveGoogleNewsLink(it.link);
            } catch (err) {
              if (fc && fcOn && isGoogleBlock(err)) {
                // Blocked while decoding: this search's other Google links are skipped; the next searches use Firecrawl.
                switchToFirecrawl(err instanceof Error ? err.message : String(err));
                break;
              }
              if (err instanceof IndexError) throw err;
              url = null;
            }
            if (!url) {
              counts.failures.push(`could not decode a Google News link: ${it.title}`);
              continue;
            }
            onOutcome(await openAndSave(ctx, url));
            await sleep(PAGE_GAP_MS);
          }
        }
      }
      if (counts.stopReason === null) counts.stopReason = "done";
    }
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    hardFailures.push(msg);
    counts.failures.push(msg);
    counts.stopReason = "error";
    providerLimit = isProviderLimit(err, feed.kind);
  }

  // Back-off and alerts (pure rule), then the sudden-drop check on a clean run.
  const run: BackoffRun = !hardFailures.length ? { kind: "clean" } : providerLimit ? { kind: "provider_limit", reasons: hardFailures } : { kind: "failed", reasons: hardFailures };
  const next = nextBackoffState(state, run, new Date());
  let alert = next.alert ? `${next.alert.reason} (failing for ${next.alert.failingForDays} days). ${next.alert.guidance}` : null;
  if (!hardFailures.length) {
    const { data: hist } = await db.from("job_run").select("rows_out").eq("feed_id", feedId).eq("status", "succeeded").order("started_at", { ascending: false }).limit(8);
    const history = (hist ?? []).map((r) => r.rows_out ?? 0);
    const drop = isSuddenDrop(counts.saved + counts.known, history);
    if (drop.drop) alert = `Sudden drop: this run found ${counts.saved + counts.known} pages against a usual ${drop.median}. Check the feed's queries or the index.`;
  }
  if (alert) console.error(`[feed ${feed.name}] ${alert}`);

  const status = hardFailures.length ? "failed" : "succeeded";
  const errorText = [alert, ...counts.failures.slice(0, 5)].filter(Boolean).join(" · ") || undefined;
  await db.rpc("feed_run_finish", {
    p_run_id: runId,
    p_status: status,
    p_rows_in: counts.found,
    p_rows_out: counts.saved + counts.known,
    p_error: errorText,
    p_cost_usd: Math.round(counts.costUsd * 10_000) / 10_000,
    p_stop_reason: counts.stopReason ?? undefined,
    p_strikes: next.state.strikes,
    p_cooldown_until: next.state.cooldownUntil ?? undefined,
    p_failing_since: next.state.failingSince ?? undefined,
    p_last_alert_at: next.state.lastAlertAt ?? undefined,
    p_last_reasons: next.state.lastReasons,
    // Our own quota stopped the run, not the source: keep the feed due so the next pass tries again (not in 14 days).
    p_keep_due: providerLimit,
  });
  const message =
    status === "failed"
      ? `Failed: ${hardFailures[0]}`
      : `Found ${counts.found}, saved ${counts.saved} new page${counts.saved === 1 ? "" : "s"}${counts.proposals ? `, ${counts.proposals} suggestions proposed` : ""}${counts.known ? `, ${counts.known} already saved` : ""}${counts.refused ? `, ${counts.refused} refused (Never-blocked site)` : ""}${counts.noise ? `, ${counts.noise} hidden as noise` : ""}.`;
  return { ...counts, outcome: "started", status, message, alert };
}

/**
 * Our own quota at a search provider, not the source: a Google News block on a news search, or Firecrawl's per-minute
 * limit. Every feed that asked at that moment would fail the same way, so the feed is not struck (backoff.ts); the
 * provider is already paused for the whole process (limiter.ts). Registers and newsroom feeds call their own site,
 * so a 429 there still counts against the feed.
 */
function isProviderLimit(err: unknown, kind: string): boolean {
  if (!(err instanceof IndexError)) return false;
  if ((err.status === 429 || err.status === 402) && /^Firecrawl/.test(err.message)) return true;
  return (kind === "account_watch" || kind === "topic") && isGoogleBlock(err);
}

/**
 * A capped search asked again for the run's window, then as day slices if that is capped too. Never throws: an error
 * part-way keeps what was found and is handed back for the caller to note (or to switch to Firecrawl on a block).
 */
async function widenCappedSearch(query: string, language: string, country: string | null, first: RssItem[], since: Date): Promise<{ items: RssItem[]; stillCapped: boolean; error: unknown }> {
  const lists: RssItem[][] = [first];
  const now = new Date();
  try {
    const [whole] = newsWindowQueries(query, since, now, 1);
    if (!whole) return { items: first, stillCapped: false, error: null };
    const w = await newsSearch(whole, language, country);
    lists.push(w);
    if (!isNewsCapped(w.length)) return { items: mergeNewsItems(lists), stillCapped: false, error: null };
    const slices = newsWindowQueries(query, since, now, NEWS_MAX_SLICES);
    if (slices.length < 2) return { items: mergeNewsItems(lists), stillCapped: true, error: null };
    let stillCapped = false;
    for (const s of slices) {
      const r = await newsSearch(s, language, country);
      lists.push(r);
      if (isNewsCapped(r.length)) stillCapped = true;
    }
    return { items: mergeNewsItems(lists), stillCapped, error: null };
  } catch (err) {
    return { items: mergeNewsItems(lists), stillCapped: false, error: err };
  }
}

/** A Google News block (429 or its 503 "unusual traffic" page), as opposed to a broken feed. */
function isGoogleBlock(err: unknown): boolean {
  return err instanceof IndexError && (err.status === 429 || err.status === 503);
}

/** The live `operator_classes` words (who counts as a public-safety operator), else the seeded defaults. */
async function operatorClasses(db: Db): Promise<OperatorClasses> {
  const now = new Date().toISOString();
  const { data: rule } = await db.from("rule_version").select("params").eq("rule", "operator_classes").eq("program", "dfr").lte("valid_from", now).or(`valid_to.is.null,valid_to.gt.${now}`).order("version", { ascending: false }).limit(1).maybeSingle();
  const classes = operatorClassesSchema.safeParse(rule?.params);
  return classes.success ? classes.data : DEFAULT_OPERATOR_CLASSES;
}

/** The feed's live searches in template order; the radar runs only the first `max` (its priority band). */
async function feedQueries(db: Db, feedId: string, max: number | null | undefined): Promise<{ query: string; language: string | null; country: string | null }[]> {
  const { data: qs } = await db.from("feed_query").select("query, language, country").eq("feed_id", feedId).is("retired_at", null).order("created_at").order("id");
  const queries = (qs ?? []) as { query: string; language: string | null; country: string | null }[];
  if (queries.length === 0) throw new IndexError(0, "This feed has no queries yet.");
  return max ? queries.slice(0, max) : queries;
}

/** The agency's domain decides the trust level: its own site is Primary; the register is Primary; the press is Strong. */
async function saveContext(db: Db, feed: FeedRow, runId: string, trigger: "job" | "ui"): Promise<SaveContext> {
  let hintName: string | null = null;
  if (feed.account_id) {
    const { data } = await db.from("account").select("canonical_name").eq("id", feed.account_id).maybeSingle();
    hintName = data?.canonical_name ?? null;
  }
  const register = feed.kind === "register";
  return {
    db,
    feedId: feed.id,
    runId,
    accountHintId: feed.account_id,
    accountHintName: hintName,
    language: feed.language ?? "en",
    country: feed.country,
    // S-local-40: the feed's trust level (backfilled as primary for registers, strong otherwise).
    tier: feed.trust,
    isPrimaryPublisher: register,
    judge: trigger === "job" || trigger === "ui",
  };
}

/** "[title words: drone, drohne]" in a newsroom feed's note → ["drone", "drohne"]. */
export function titleWordsFromNote(note: string | null): string[] {
  const m = note ? /\[title words:\s*([^\]]+)\]/i.exec(note) : null;
  return m?.[1] ? m[1].split(",").map((w) => w.trim().toLowerCase()).filter(Boolean) : [];
}
