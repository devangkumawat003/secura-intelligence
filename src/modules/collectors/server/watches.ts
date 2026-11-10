import "server-only";
import { selectAll } from "@/shared/paging";
import { z } from "zod";
import type { Json } from "@/shared/db/types";
import type { LanguageKeywords } from "../rules/keywords";
import { languageForAgency } from "../rules/keywords";
import { accountWatchQueries, type FeedQuery } from "../rules/queries";
import { REGISTER_BUDGET, WATCH_BUDGET, WATCH_CADENCE_DAYS } from "../rules/vocab";
import { jobDb, type Db } from "./db";

/**
 * Account watches: one disabled feed per agency with template queries
 * (design › Account watch). A person switches them on in batches (FR-SRC-7).
 * The template never rewrites a query a person edited (locked).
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

export async function templateQueriesFor(db: Db, account: AccountLite, override: Awaited<ReturnType<typeof keywordOverride>>): Promise<FeedQuery[]> {
  const { data: aliases } = await db.from("account_alias").select("alias, language").eq("account_id", account.id).limit(20);
  const language = languageForAgency(account.country_code, account.native_name);
  const names = [account.canonical_name, account.native_name, ...(aliases ?? []).filter((a) => !a.language || a.language.toLowerCase().startsWith(language)).map((a) => a.alias)].filter((n): n is string => !!n);
  return accountWatchQueries({ names, country: account.country_code, language, domain: account.domain, keywordOverride: override });
}

export type EnsureWatchesResult = { created: number; refreshed: number; agencies: number };

/** Creates the missing watches (disabled) and refreshes template queries on all of them. Service role. */
export async function ensureAccountWatches(): Promise<EnsureWatchesResult> {
  const db = jobDb();
  const override = await keywordOverride(db);
  // NFR-12: page by page (PostgREST stops each request at 1000 rows).
  const accounts = await selectAll((from, to) => db.from("account").select("id, canonical_name, native_name, country_code, domain").is("merged_into_id", null).in("kind", ["agency", "parent_body"]).order("id").range(from, to), { what: "accounts" });
  const tiers = await selectAll((from, to) => db.from("account_dfr_profile").select("account_id, tier").order("account_id").range(from, to), { what: "profiles" });
  const tierOf = new Map(tiers.map((t) => [t.account_id, t.tier]));
  const existing = await selectAll((from, to) => db.from("feed").select("id, account_id").eq("kind", "account_watch").order("id").range(from, to), { what: "watches" });
  const feedOf = new Map(existing.map((f) => [f.account_id, f.id]));
  let created = 0;
  let refreshed = 0;
  for (const a of accounts ?? []) {
    const language = languageForAgency(a.country_code, a.native_name);
    let feedId = feedOf.get(a.id) ?? null;
    if (!feedId) {
      const tier = tierOf.get(a.id);
      const cadence = tier === 1 || tier === 2 ? WATCH_CADENCE_DAYS.tier12 : tier === 3 ? WATCH_CADENCE_DAYS.tier3 : WATCH_CADENCE_DAYS.unknown;
      const { data, error: ce } = await db.rpc("create_feed", {
        p_kind: "account_watch",
        p_lane: "news",
        p_name: `Watch: ${a.canonical_name}`,
        p_account_id: a.id,
        p_language: language,
        p_country: a.country_code ?? undefined,
        p_cadence_days: cadence,
        p_budget_run: WATCH_BUDGET.run,
        p_budget_month: WATCH_BUDGET.month,
        p_enabled: false,
      });
      if (ce || !data) continue;
      feedId = data;
      created += 1;
    }
    const queries: Json = (await templateQueriesFor(db, a, override)).map((q) => ({ query: q.query, language: q.language, country: q.country }));
    const { error: qe } = await db.rpc("set_feed_queries", { p_feed_id: feedId, p_queries: queries, p_origin: "template" });
    if (!qe) refreshed += 1;
  }
  return { created, refreshed, agencies: (accounts ?? []).length };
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
