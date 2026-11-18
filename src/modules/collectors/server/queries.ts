import "server-only";
import { selectAll } from "@/shared/paging";
import fs from "node:fs";
import path from "node:path";
import { cache } from "react";
import { z } from "zod";
import { listAppUsers } from "@/modules/admin/server";
import { normalizeUrl } from "@/modules/evidence";
import { requireUser } from "@/shared/auth/session";
import { createClient } from "@/shared/supabase/server";
import { FEED_WORDS } from "@/shared/ui/words";
import { yieldFlag } from "../rules/health";
import { FEED_KINDS, FEED_LANES, FEED_SWITCHES, STOP_REASONS, TRIAGE_STATUSES, WORD_SORTS, type FeedSwitch } from "../rules/vocab";
import { keywordOverride, templateQueriesFor } from "./watches";
import type { AccountWatchView, FeedDetailView, FeedListRow, FeedRunRow, FeedsPageView, SwitchView } from "./types";

const formatDate = (iso: string | null | undefined) =>
  iso ? new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "UTC" }).format(new Date(iso)) : null;

const healthRow = z.object({
  feed_id: z.uuid(),
  kind: z.enum(FEED_KINDS),
  lane: z.enum(FEED_LANES),
  name: z.string(),
  account_id: z.uuid().nullable(),
  account_name: z.string().nullable(),
  language: z.string().nullable(),
  country: z.string().nullable(),
  cadence_days: z.number().int(),
  budget_run: z.number().int(),
  budget_month: z.number().int(),
  enabled: z.boolean(),
  last_run_at: z.string().nullable(),
  strikes: z.number().int(),
  cooldown_until: z.string().nullable(),
  pages_week: z.coerce.number(),
  pages_month: z.coerce.number(),
  pages_total: z.coerce.number(),
  pages_with_facts: z.coerce.number(),
  pages_unreadable: z.coerce.number(),
  pages_noise: z.coerce.number(),
  cost_month_usd: z.coerce.number(),
  last_run_status: z.enum(["running", "succeeded", "failed", "skipped"]).nullable(),
  last_run_error: z.string().nullable(),
  last_stop_reason: z.enum(STOP_REASONS).nullable(),
});
const HEALTH_COLUMNS =
  "feed_id, kind, lane, name, account_id, account_name, language, country, cadence_days, budget_run, budget_month, enabled, last_run_at, strikes, cooldown_until, pages_week, pages_month, pages_total, pages_with_facts, pages_unreadable, pages_noise, cost_month_usd, last_run_status, last_run_error, last_stop_reason";

function toRow(h: z.infer<typeof healthRow>, runs: { pages: number; withFacts: number }[] = []): FeedListRow {
  return {
    id: h.feed_id,
    kind: h.kind,
    lane: h.lane,
    name: h.name,
    accountId: h.account_id,
    accountName: h.account_name,
    language: h.language,
    country: h.country,
    cadenceDays: h.cadence_days,
    budgetRun: h.budget_run,
    budgetMonth: h.budget_month,
    enabled: h.enabled,
    lastRunOn: formatDate(h.last_run_at),
    pagesWeek: h.pages_week,
    pagesMonth: h.pages_month,
    pagesTotal: h.pages_total,
    pagesWithFacts: h.pages_with_facts,
    pagesUnreadable: h.pages_unreadable,
    pagesNoise: h.pages_noise,
    costMonthUsd: h.cost_month_usd,
    lastRunStatus: h.last_run_status,
    lastRunError: h.last_run_error,
    lastStopReason: h.last_stop_reason,
    coolingUntil: h.cooldown_until && new Date(h.cooldown_until).getTime() > Date.now() ? formatDate(h.cooldown_until) : null,
    strikes: h.strikes,
    yieldFlag: yieldFlag(runs),
  };
}

const switchRow = z.object({ job: z.string(), enabled: z.boolean(), note: z.string().nullable(), changed_by: z.uuid().nullable(), changed_at: z.string() });

async function loadSwitches(supabase: Awaited<ReturnType<typeof createClient>>): Promise<SwitchView[]> {
  const [{ data }, users] = await Promise.all([supabase.from("job_switch").select("job, enabled, note, changed_by, changed_at").in("job", [...FEED_SWITCHES]), listAppUsers()]);
  const rows = z.array(switchRow).parse(data ?? []);
  return FEED_SWITCHES.map((job) => {
    const r = rows.find((x) => x.job === job);
    return { job, label: FEED_WORDS.switch[job], enabled: r?.enabled ?? true, note: r?.note ?? null, changedBy: r?.changed_by ? (users.find((u) => u.id === r.changed_by)?.display_name ?? "a teammate") : null, changedOn: r ? formatDate(r.changed_at) : null };
  });
}

const canManage = (role: string | null) => role === "approver" || role === "admin";

/** Research › Feeds. */
export const getFeedsPage = cache(async (): Promise<FeedsPageView> => {
  const user = await requireUser();
  const supabase = await createClient();
  const [switches, { data: health }, { data: cov }, hidden] = await Promise.all([
    loadSwitches(supabase),
    selectAll((from, to) => supabase.from("v_feed_health").select(HEALTH_COLUMNS).order("lane").order("name").order("feed_id").range(from, to), { what: "feeds", cap: 200_000 }).then((data) => ({ data })),
    selectAll((from, to) => supabase.from("v_account_coverage").select("account_id, canonical_name, tier, last_page_at, watched").order("account_id").range(from, to), { what: "coverage rows" }).then((data) => ({ data })),
    supabase.from("v_hidden_pages").select("source_item_id", { count: "exact", head: true }),
  ]);
  const rows = z.array(healthRow).parse(health);
  const feeds = rows.map((h) => toRow(h));
  const watches = feeds.filter((f) => f.kind === "account_watch");
  const coverage = (cov ?? []) as { account_id: string; canonical_name: string; tier: number | null; last_page_at: string | null; watched: boolean }[];
  const sixMonths = Date.now() - 182 * 86_400_000;
  const stale = coverage.filter((c) => !c.last_page_at || new Date(c.last_page_at).getTime() < sixMonths);
  return {
    switches,
    feeds: feeds.filter((f) => f.kind !== "account_watch"),
    watches: { total: watches.length, enabled: watches.filter((w) => w.enabled).length },
    coverage: {
      agencies: coverage.length,
      watched: coverage.filter((c) => c.watched).length,
      noPage6Months: stale.length,
      neverSeen: coverage.filter((c) => !c.last_page_at).length,
      sample: stale
        .sort((a, b) => (a.tier ?? 9) - (b.tier ?? 9) || a.canonical_name.localeCompare(b.canonical_name))
        .slice(0, 12)
        .map((c) => ({ id: c.account_id, name: c.canonical_name, lastPageOn: formatDate(c.last_page_at), tier: c.tier })),
    },
    hidden: { total: hidden.count ?? 0 },
    canManage: canManage(user.tokenRole),
    newsOff: !(switches.find((s) => s.job === "feed_news")?.enabled ?? true),
  };
});

/** All account watches, for the watches list (`/research?show=watches`). */
export const listWatches = cache(async (): Promise<FeedListRow[]> => {
  await requireUser();
  const supabase = await createClient();
  const data = await selectAll((from, to) => supabase.from("v_feed_health").select(HEALTH_COLUMNS).eq("kind", "account_watch").order("enabled", { ascending: false }).order("name").order("feed_id").range(from, to), { what: "watches" });
  return z.array(healthRow).parse(data).map((h) => toRow(h));
});

const goldSchema = z.object({ cases: z.array(z.object({ url: z.string(), agency: z.object({ name: z.string() }).optional(), page: z.string().optional(), id: z.string() })) });
function goldPagesFor(accountName: string | null): { url: string; title: string }[] {
  if (!accountName) return [];
  try {
    const file = path.join(process.cwd(), "src", "modules", "extraction", "evals", "gold", "cases.json");
    const gold = goldSchema.parse(JSON.parse(fs.readFileSync(file, "utf8")));
    const needle = accountName.toLowerCase();
    return gold.cases.filter((c) => (c.agency?.name ?? c.id).toLowerCase().includes(needle) || needle.includes((c.agency?.name ?? "").toLowerCase())).map((c) => ({ url: c.url, title: c.id.split("|")[0] ?? c.url }));
  } catch {
    return [];
  }
}

/** `/research/feeds/[id]`. */
export const getFeed = cache(async (id: string): Promise<FeedDetailView | null> => {
  const user = await requireUser();
  if (!z.uuid().safeParse(id).success) return null;
  const supabase = await createClient();
  const { data: h, error } = await supabase.from("v_feed_health").select(HEALTH_COLUMNS).eq("feed_id", id).maybeSingle();
  if (error) throw new Error(`Could not load the feed: ${error.message}`);
  if (!h) return null;
  const health = healthRow.parse(h);
  const [{ data: qs }, { data: runs }, { data: hits }] = await Promise.all([
    supabase.from("feed_query").select("id, query, language, country, origin, locked").eq("feed_id", id).is("retired_at", null).order("created_at"),
    supabase.from("job_run").select("id, started_at, status, rows_in, rows_out, error, stop_reason, cost_usd").eq("feed_id", id).order("started_at", { ascending: false }).limit(30),
    supabase.from("feed_hit").select("source_item_id, found_at, source_item(title, url), page_triage:page_triage!feed_hit_source_item_id_fkey(word_sort, judge_score, judge_reason, readable, status)").eq("feed_id", id).order("found_at", { ascending: false }).limit(100),
  ]);
  const runRows: FeedRunRow[] = z
    .array(z.object({ id: z.uuid(), started_at: z.string(), status: z.enum(["running", "succeeded", "failed", "skipped"]), rows_in: z.number().nullable(), rows_out: z.number().nullable(), error: z.string().nullable(), stop_reason: z.enum(STOP_REASONS).nullable(), cost_usd: z.coerce.number().nullable() }))
    .parse(runs ?? [])
    .map((r) => ({ id: r.id, startedOn: formatDate(r.started_at) ?? "", status: r.status, found: r.rows_in, saved: r.rows_out, error: r.error, stopReason: r.stop_reason, costUsd: r.cost_usd }));
  const hitRowsRaw = (hits ?? []) as unknown as { source_item_id: string; found_at: string; source_item: { title: string | null; url: string } | null; page_triage: { word_sort: string; judge_score: number | null; judge_reason: string | null; readable: boolean; status: string } | null }[];
  const itemIds = hitRowsRaw.map((x) => x.source_item_id);
  const { data: withFacts } = itemIds.length ? await supabase.from("claim_evidence").select("source_item_id").in("source_item_id", itemIds) : { data: [] };
  const factItems = new Set((withFacts ?? []).map((e) => e.source_item_id));
  const hitRows = hitRowsRaw.map((x) => ({
    itemId: x.source_item_id,
    title: x.source_item?.title ?? x.source_item?.url ?? "(page)",
    url: x.source_item?.url ?? "",
    foundOn: formatDate(x.found_at) ?? "",
    wordSort: WORD_SORTS.find((w) => w === x.page_triage?.word_sort) ?? null,
    judgeScore: x.page_triage?.judge_score ?? null,
    judgeReason: x.page_triage?.judge_reason ?? null,
    readable: x.page_triage?.readable ?? true,
    status: TRIAGE_STATUSES.find((s) => s === x.page_triage?.status) ?? "to_read",
    hasFacts: factItems.has(x.source_item_id),
  }));
  // Missed: gold-set pages for this agency that no feed has saved at all.
  const gold = goldPagesFor(health.account_name);
  let missed: { url: string; title: string }[] = [];
  if (gold.length) {
    const { data: saved } = await supabase.from("source_item").select("normalized_url").in("normalized_url", gold.map((g) => normalizeUrl(g.url)));
    const have = new Set((saved ?? []).map((s) => s.normalized_url));
    missed = gold.filter((g) => !have.has(normalizeUrl(g.url)));
  }
  const yieldRuns = runRows.filter((r) => r.status === "succeeded").map((r) => ({ pages: r.saved ?? 0, withFacts: 0 }));
  return {
    feed: toRow(health, yieldRuns.map((r, i) => (i === 0 ? { ...r, withFacts: hitRows.filter((h) => h.hasFacts).length } : r))),
    queries: z.array(z.object({ id: z.uuid(), query: z.string(), language: z.string().nullable(), country: z.string().nullable(), origin: z.enum(["template", "manual"]), locked: z.boolean() })).parse(qs ?? []),
    runs: runRows,
    hits: hitRows,
    missed,
    canManage: canManage(user.tokenRole),
  };
});

/** Account page › Watch. */
export const getAccountWatch = cache(async (accountId: string): Promise<AccountWatchView> => {
  const user = await requireUser();
  const supabase = await createClient();
  const [{ data: h }, { data: acc }, switches] = await Promise.all([
    supabase.from("v_feed_health").select("feed_id, enabled, cadence_days, last_run_at, last_run_status, pages_total, last_run_error").eq("account_id", accountId).eq("kind", "account_watch").maybeSingle(),
    supabase.from("account").select("id, canonical_name, native_name, country_code, domain").eq("id", accountId).maybeSingle(),
    loadSwitches(supabase),
  ]);
  const feed = h ? { id: h.feed_id as string, enabled: Boolean(h.enabled), cadenceDays: Number(h.cadence_days), lastRunOn: formatDate(h.last_run_at as string | null), lastRunStatus: (h.last_run_status as string | null) ?? null, pagesTotal: Number(h.pages_total ?? 0), pagesFromAlerts: 0, lastRunError: (h.last_run_error as string | null) ?? null } : null;
  if (feed) {
    // Research files its pages under this feed too (job_run_id null); only the alerts' own runs count here.
    const { count } = await supabase.from("feed_hit").select("id", { count: "exact", head: true }).eq("feed_id", feed.id).not("job_run_id", "is", null);
    feed.pagesFromAlerts = count ?? 0;
  }
  const { data: qs } = feed ? await supabase.from("feed_query").select("id, query, origin, locked").eq("feed_id", feed.id).is("retired_at", null).order("created_at") : { data: [] };
  const suggested = acc ? (await templateQueriesFor(supabase, acc, await keywordOverride(supabase))).map((q) => q.query) : [];
  return {
    accountId,
    feed,
    queries: z.array(z.object({ id: z.uuid(), query: z.string(), origin: z.enum(["template", "manual"]), locked: z.boolean() })).parse(qs ?? []),
    suggested,
    canManage: canManage(user.tokenRole),
    newsOff: !(switches.find((s) => s.job === ("feed_news" as FeedSwitch))?.enabled ?? true),
  };
});
