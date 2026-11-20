import "server-only";
import { selectAll } from "@/shared/paging";
import { z } from "zod";
import type { Json } from "@/shared/db/types";
import type { LanguageKeywords } from "../rules/keywords";
import { languageForAgency } from "../rules/keywords";
import { accountWatchQueries, countryNewsQueries, siteWatchQueries, type FeedQuery, type WatchInput } from "../rules/queries";
import { REGISTER_BUDGET, WATCH_BUDGET, WATCH_CADENCE_DAYS } from "../rules/vocab";
import { jobDb, type Db } from "./db";
import { TRACKED_ACCOUNT_KINDS } from "@/shared/tracked-kinds";

/**
 * Account watches: one news watch (Google News) and one web watch (Firecrawl) per agency, with template queries
 * (design › Account watch). Owner decision 20 (12 Nov 2026): every watch runs on the radar schedule, so new watches
 * start switched on; the off switches (all feeds, lane, firecrawl, the feed) stay. The template never rewrites a
 * query a person edited (locked).
 */
const keywordOverrideSchema = z.record(z.string(), z.object({ drone: z.array(z.string()).optional(), dock: z.array(z.string()).optional(), agency: z.array(z.string()).optional() })).optional();

export async function keywordOverride(db: Db): Promise<Partial<Record<string, Partial<LanguageKeywords>>> | null> {
  const now = new Date().toISOString();
  const { data } = await db.from("rule_version").select("params").eq("rule", "keywords").eq("program", "dfr").lte("valid_from", now).or(`valid_to.is.null,valid_to.gt.${now}`).order("version", { ascending: false }).limit(1).maybeSingle();
  const params = (data?.params ?? {}) as { native?: unknown };
  const parsed = keywordOverrideSchema.safeParse(params.native);
  return parsed.success ? (parsed.data ?? null) : null;
}

type AccountLite = { id: string; canonical_name: string; native_name: string | null; country_code: string | null; domain: string | null };
type Alias = { alias: string; language: string | null };

function watchInput(account: AccountLite, aliases: Alias[], override: WatchInput["keywordOverride"]): WatchInput {
  const language = languageForAgency(account.country_code, account.native_name);
  const names = [account.canonical_name, account.native_name, ...aliases.filter((a) => !a.language || a.language.toLowerCase().startsWith(language)).map((a) => a.alias)].filter((n): n is string => !!n);
  return { names, country: account.country_code, language, domain: account.domain, keywordOverride: override };
}

export async function templateQueriesFor(db: Db, account: AccountLite, override: Awaited<ReturnType<typeof keywordOverride>>): Promise<FeedQuery[]> {
  const { data: aliases } = await db.from("account_alias").select("alias, language").eq("account_id", account.id).limit(20);
  return accountWatchQueries(watchInput(account, aliases ?? [], override));
}

/** `enabled`: switched-off account watches upkeep switched on (`enable_account_watches`, rule `upkeepMayEnable`). */
export type EnsureWatchesResult = { created: number; refreshed: number; agencies: number; failed: number; enabled: number };

/** Runs `fn` over `items`, `n` at a time (thousands of RPC calls; one by one took too long). */
async function pool<T>(items: T[], n: number, fn: (x: T) => Promise<void>): Promise<void> {
  let i = 0;
  await Promise.all(
    Array.from({ length: Math.min(n, items.length) }, async () => {
      while (i < items.length) {
        const x = items[i++] as T;
        await fn(x);
      }
    }),
  );
}

/** Aliases of these accounts, 200 accounts per read (there are more than 20,000 aliases in all). */
async function aliasesFor(db: Db, ids: string[]): Promise<{ account_id: string; alias: string; language: string | null }[]> {
  const out: { account_id: string; alias: string; language: string | null }[] = [];
  for (let i = 0; i < ids.length; i += 200) {
    const chunk = ids.slice(i, i + 200);
    out.push(...(await selectAll((from, to) => db.from("account_alias").select("account_id, alias, language").in("account_id", chunk).order("id").range(from, to), { what: "aliases" })));
  }
  return out;
}

type WatchKind = { kind: "account_watch" | "site"; lane: "news" | "agency_site"; prefix: string; queries: (input: WatchInput) => FeedQuery[] };
const NEWS_WATCH: WatchKind = { kind: "account_watch", lane: "news", prefix: "Watch", queries: accountWatchQueries };
const WEB_WATCH: WatchKind = { kind: "site", lane: "agency_site", prefix: "Web", queries: siteWatchQueries };

async function ensureWatches(w: WatchKind, opts: { country?: string | null } = {}): Promise<EnsureWatchesResult> {
  const db = jobDb();
  const override = await keywordOverride(db);
  // NFR-12: page by page (PostgREST stops each request at 1000 rows).
  const accounts = await selectAll(
    (from, to) => {
      let q = db.from("account").select("id, canonical_name, native_name, country_code, domain").is("merged_into_id", null).in("kind", TRACKED_ACCOUNT_KINDS);
      if (opts.country) q = q.eq("country_code", opts.country.toUpperCase());
      return q.order("id").range(from, to);
    },
    { what: "accounts" },
  );
  const [tiers, aliases, existing] = await Promise.all([
    selectAll((from, to) => db.from("account_dfr_profile").select("account_id, tier").order("account_id").range(from, to), { what: "profiles" }),
    aliasesFor(db, accounts.map((a) => a.id)),
    selectAll((from, to) => db.from("feed").select("id, account_id").eq("kind", w.kind).not("account_id", "is", null).order("id").range(from, to), { what: "watches" }),
  ]);
  const tierOf = new Map(tiers.map((t) => [t.account_id, t.tier]));
  const aliasesOf = new Map<string, Alias[]>();
  for (const a of aliases) aliasesOf.set(a.account_id, [...(aliasesOf.get(a.account_id) ?? []), a].slice(0, 20));
  const feedOf = new Map(existing.map((f) => [f.account_id, f.id]));
  let created = 0;
  let refreshed = 0;
  let failed = 0;
  let blocked: string | null = null;
  await pool(accounts, 8, async (a) => {
    if (blocked) return;
    const input = watchInput(a, aliasesOf.get(a.id) ?? [], override);
    const queries = w.queries(input);
    if (queries.length === 0) return;
    let feedId = feedOf.get(a.id) ?? null;
    if (!feedId) {
      const tier = tierOf.get(a.id);
      // cadence_days is only the fallback for Run due; the radar decides from the account's current priority.
      const cadence = tier === 1 || tier === 2 ? WATCH_CADENCE_DAYS.tier12 : tier === 3 ? WATCH_CADENCE_DAYS.tier3 : WATCH_CADENCE_DAYS.unknown;
      const { data, error: ce } = await db.rpc("create_feed", {
        p_kind: w.kind,
        p_lane: w.lane,
        p_name: `${w.prefix}: ${a.canonical_name}`,
        p_account_id: a.id,
        p_language: input.language ?? undefined,
        p_country: a.country_code ?? undefined,
        p_cadence_days: cadence,
        p_budget_run: WATCH_BUDGET.run,
        p_budget_month: WATCH_BUDGET.month,
        p_enabled: true,
        p_level: "account",
      });
      if (ce?.code === "23514" && w.kind === "site") {
        // The feed CHECK lets only a news watch name an account until S-local-47 is applied: stop, don't try 11,000 times.
        blocked = "Web watches need S-local-47 (a site feed cannot name an account yet).";
        return;
      }
      if (ce || !data) {
        failed += 1;
        return;
      }
      feedId = data;
      created += 1;
    }
    const rows: Json = queries.map((q) => ({ query: q.query, language: q.language, country: q.country }));
    const { error: qe } = await db.rpc("set_feed_queries", { p_feed_id: feedId, p_queries: rows, p_origin: "template" });
    if (qe) failed += 1;
    else refreshed += 1;
  });
  if (blocked) throw new Error(blocked);
  // Remediation plan Phase 4 item 2: switch on the account watches the research agent created switched off (and any
  // other no person chose off; a person's switch-off is final). One call covers news and web watches.
  const { data: enabled, error: ee } = await db.rpc("enable_account_watches");
  if (ee) throw new Error(`Could not switch on account watches: ${ee.message}`);
  return { created, refreshed, agencies: accounts.length, failed, enabled: enabled ?? 0 };
}

/** Creates the missing news watches (switched on) and refreshes template queries on all of them. Service role. */
export const ensureAccountWatches = (opts: { country?: string | null } = {}) => ensureWatches(NEWS_WATCH, opts);

/** The same for the web-search watches (Firecrawl lane, owner decision 20). Service role. */
export const ensureSiteWatches = (opts: { country?: string | null } = {}) => ensureWatches(WEB_WATCH, opts);

export type EnsureCountryNewsResult = { feeds: number; created: number; refreshed: number; failed: number };

/**
 * A country and language needs at least this many accounts to get its own news searches. Owner decision 25
 * (17 Nov 2026): 1, so small countries and language groups (German-speaking Belgium, Luxembourg …) are searched too.
 */
export const COUNTRY_NEWS_MIN_ACCOUNTS = 1;

/**
 * The radar's country news searches (owner, 12 Nov 2026: search per country, not per account): one feed per country
 * and language with at least one account (language from `languageForAgency`, so Belgium gets nl and fr), named
 * "News: <CC> (<lang>)", source `radar:<cc>:<lang>`, daily, switched on, template searches refreshed. Service role.
 */
export async function ensureCountryNewsFeeds(opts: { country?: string | null } = {}): Promise<EnsureCountryNewsResult> {
  const db = jobDb();
  const override = await keywordOverride(db);
  const accounts = await selectAll(
    (from, to) => {
      let q = db.from("account").select("country_code, native_name").is("merged_into_id", null).in("kind", TRACKED_ACCOUNT_KINDS).not("country_code", "is", null);
      if (opts.country) q = q.eq("country_code", opts.country.toUpperCase());
      return q.order("id").range(from, to);
    },
    { what: "accounts" },
  );
  const counts = new Map<string, number>();
  for (const a of accounts) {
    if (!a.country_code || !/^[A-Z]{2}$/.test(a.country_code)) continue;
    const k = `${a.country_code}|${languageForAgency(a.country_code, a.native_name)}`;
    counts.set(k, (counts.get(k) ?? 0) + 1);
  }
  const wanted = [...counts.entries()].filter(([, n]) => n >= COUNTRY_NEWS_MIN_ACCOUNTS).map(([k]) => k.split("|") as [string, string]);
  const { data: existing } = await db.from("feed").select("id, source_url").eq("kind", "topic").like("source_url", "radar:%");
  const feedOf = new Map((existing ?? []).map((f) => [f.source_url, f.id]));
  const out: EnsureCountryNewsResult = { feeds: wanted.length, created: 0, refreshed: 0, failed: 0 };
  for (const [cc, lang] of wanted) {
    const source = `radar:${cc.toLowerCase()}:${lang}`;
    let feedId = feedOf.get(source) ?? null;
    if (!feedId) {
      const { data, error } = await db.rpc("create_feed", {
        p_kind: "topic",
        p_lane: "news",
        p_name: `News: ${cc} (${lang})`,
        p_language: lang,
        p_country: cc,
        p_source_url: source,
        p_enabled: true,
        p_schedule: "daily",
        p_level: "country",
        p_budget_run: 150,
        p_budget_month: 4000,
        p_note: "Radar country news searches (owner, 12 Nov 2026): every agency in the country, matched by the reader and Match review.",
      });
      if (error || !data) {
        out.failed += 1;
        continue;
      }
      feedId = data;
      out.created += 1;
    }
    const rows: Json = countryNewsQueries(lang, cc, override).map((q) => ({ query: q.query, language: q.language, country: q.country }));
    const { error: qe } = await db.rpc("set_feed_queries", { p_feed_id: feedId, p_queries: rows, p_origin: "template" });
    if (qe) out.failed += 1;
    else out.refreshed += 1;
  }
  return out;
}

/** The register feeds we ship: TED per watched country (EU + NO/CH/GB), switched on (an open API). */
export async function ensureRegisterFeeds(countries: string[]): Promise<number> {
  const db = jobDb();
  const { data: existing } = await db.from("feed").select("country").eq("kind", "register").eq("source_url", "ted");
  const have = new Set((existing ?? []).map((f) => f.country));
  let n = 0;
  for (const c of countries) {
    if (have.has(c)) continue;
    const { error } = await db.rpc("create_feed", { p_kind: "register", p_lane: "register", p_name: `EU tenders (TED): ${c}`, p_country: c, p_cadence_days: 1, p_budget_run: REGISTER_BUDGET.run, p_budget_month: REGISTER_BUDGET.month, p_enabled: true, p_source_url: "ted" });
    if (!error) n += 1;
  }
  return n;
}
