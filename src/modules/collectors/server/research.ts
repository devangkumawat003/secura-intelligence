import "server-only";
import { selectAll, selectIn } from "@/shared/paging";
import { z } from "zod";
import { listAppUsers } from "@/modules/admin/server";
import { CLAIM_TYPES, CONFIDENCE_LABELS, DFR_STAGES, factSentence } from "@/modules/claims";
import { type Playbook } from "@/modules/extraction";
import { parseAsk, readSnapshot, runDiscovery, runResearch, type DiscoveryCountry, type DiscoveryResult, type DiscoveryTools, type ResearchContext, type ResearchRunResult, type ResearchTools, type ToolResult } from "@/modules/extraction/server";
import type { AskPlan } from "@/modules/extraction";
import { batchCountries, planCountries, regionCountries, type CountryPlan } from "../rules/geography";
import { topicQueries } from "../rules/queries";
import { firecrawlConfig, webSearch } from "./firecrawl";
import { requireUser } from "@/shared/auth/session";
import { createClient } from "@/shared/supabase/server";
import { languageFor, languageForAgency } from "../rules/keywords";
import { jobDb, sleep, type Db } from "./db";
import { newsSearch, resolveGoogleNewsLink } from "./google-news";
import { openAndSave, saveRendered, type SaveContext } from "./save";
import { createAdminClient } from "@/shared/supabase/admin";
import type { NoticePage } from "../rules/ted";
import { tenderSearchTed } from "./ted";
import { sinceDate } from "../rules/ted";
import { keywordOverride, templateQueriesFor } from "./watches";

/**
 * The research agent's tools, built on the feeds' tools (design › Architecture:
 * one implementation per feed, two callers). The agent saves pages against
 * the agency's watch feed (created switched on if missing: owner decision 20, every account watch runs on the radar
 * schedule; remediation plan Phase 4 item 2) with the agency as the hint; a person reads them like any collected page.
 */
async function watchFeedId(db: Db, account: { id: string; canonical_name: string; country_code: string | null }): Promise<string> {
  const { data } = await db.rpc("create_feed", { p_kind: "account_watch", p_lane: "news", p_name: `Watch: ${account.canonical_name}`, p_account_id: account.id, p_country: account.country_code ?? undefined, p_enabled: true });
  if (!data) throw new Error("Could not find or create the agency's watch feed.");
  return data;
}

async function newsOn(db: Db): Promise<boolean> {
  const { data } = await db.from("job_switch").select("job, enabled").in("job", ["feeds", "feed_news"]);
  return (data ?? []).every((s) => s.enabled);
}
async function firecrawlOn(db: Db): Promise<boolean> {
  if (!firecrawlConfig()) return false;
  const { data } = await db.from("job_switch").select("enabled").eq("job", "firecrawl").maybeSingle();
  return data?.enabled !== false;
}

function researchTools(ctx: SaveContext, language: string, country: string | null): ResearchTools {
  // TED's HTML pages need JavaScript; a notice the agent opens is saved from the API rendering the search returned.
  const notices = new Map<string, NoticePage>();
  const search = async (query: string): Promise<ToolResult> => {
    const items = await newsSearch(query, language, country);
    const out: string[] = [];
    const skipped: { url: string; reason: string }[] = [];
    for (const it of items.slice(0, 10)) {
      let url: string | null = null;
      try {
        url = await resolveGoogleNewsLink(it.link);
      } catch {
        url = null;
      }
      if (!url) {
        skipped.push({ url: it.link, reason: "could not decode the Google News link" });
        continue;
      }
      out.push(`- ${it.title}${it.sourceName ? ` (${it.sourceName}` : ""}${it.publishedAt ? `${it.sourceName ? ", " : "("}${it.publishedAt.slice(0, 10)})` : it.sourceName ? ")" : ""} ${url}`);
      await sleep(300);
    }
    return { summary: out.length ? `${items.length} results, first ${out.length}:\n${out.join("\n")}` : `no results (${items.length} links, none decodable)`, count: items.length, skipped };
  };
  const fc = firecrawlConfig();
  const web = async (query: string, opts: { recent?: boolean } = {}): Promise<ToolResult> => {
    if (!fc) return search(query);
    const r = await webSearch(fc, { query, lang: language, country, limit: 10, recent: opts.recent });
    return { summary: r.results.length ? `${r.results.length} results:\n${r.results.map((x) => `- ${x.title ?? "(no title)"} ${x.url}${x.description ? `\n  ${x.description.slice(0, 160)}` : ""}`).join("\n")}` : "no results", count: r.results.length, costUsd: r.costUsd };
  };
  return {
    webSearch: web,
    newsSearch: search,
    siteSearch: fc ? (q: string) => web(q) : search,
    tenderSearch: async (words) => {
      const res = await tenderSearchTed({ country, sinceYyyymmdd: sinceDate(365), limit: 25 });
      for (const p of res.pages) notices.set(p.url, p);
      const w = words.trim().toLowerCase();
      const matching = w ? res.pages.filter((p) => p.text.toLowerCase().includes(w)) : res.pages;
      const list = (matching.length ? matching : res.pages).slice(0, 10);
      return { summary: list.length ? `${res.total} notices in the last year, first ${list.length}:\n${list.map((p) => `- ${p.title}${p.buyer ? ` (${p.buyer}` : ""}${p.publishDate ? `${p.buyer ? ", " : "("}${p.publishDate})` : p.buyer ? ")" : ""} ${p.url}`).join("\n")}` : "no notices", count: res.total };
    },
    openAndSave: async (url) => {
      const notice = notices.get(url) ?? notices.get(url.replace(/\/$/, ""));
      const r = notice ? await saveRendered({ ...ctx, tier: "primary", isPrimaryPublisher: true }, notice) : await openAndSave(ctx, url);
      if (r.kind === "saved" || r.kind === "known") {
        const { data } = await ctx.db.from("source_item").select("title, snapshot_path").eq("id", r.itemId).maybeSingle();
        const text = (await readSnapshot(ctx.db, data?.snapshot_path ?? null)) ?? "";
        return { summary: `saved as ${r.itemId} · ${data?.title ?? url}${r.kind === "known" ? " (already saved)" : r.wordSort === "noise" ? " (sorted as noise: no drone words)" : ""}\n${text.slice(0, 600)}`, count: 1, savedItemIds: [r.itemId], costUsd: r.kind === "saved" ? r.costUsd : 0 };
      }
      return { summary: `not saved: ${r.reason}`, count: 0, skipped: [{ url, reason: r.reason }] };
    },
    readSaved: async (itemId) => {
      const { data } = await ctx.db.from("source_item").select("title, url, snapshot_path").eq("id", itemId).maybeSingle();
      if (!data) return { summary: "unknown page id", count: 0 };
      const text = (await readSnapshot(ctx.db, data.snapshot_path)) ?? "";
      return { summary: `${data.title ?? data.url}\n${text.slice(0, 6000)}`, count: 1 };
    },
    pageText: async (itemId) => {
      const { data } = await ctx.db.from("source_item").select("title, url, snapshot_path").eq("id", itemId).maybeSingle();
      if (!data) return null;
      return { title: data.title, url: data.url, text: (await readSnapshot(ctx.db, data.snapshot_path)) ?? "" };
    },
  };
}

const claimRow = z.object({ id: z.uuid(), claim_type: z.enum(CLAIM_TYPES), stage: z.enum(DFR_STAGES).nullable(), value: z.record(z.string(), z.unknown()).catch({}), confidence: z.enum(CONFIDENCE_LABELS), confidence_override: z.enum(CONFIDENCE_LABELS).nullable(), person: z.object({ full_name: z.string() }).nullable() });

async function researchContext(db: Db, account: { id: string; canonical_name: string; native_name: string | null; country_code: string | null; domain: string | null; parent_account_id: string | null }): Promise<ResearchContext> {
  const [claims, parent, pages, override] = await Promise.all([
    db.from("claim").select("id, claim_type, stage, value, confidence, confidence_override, person:person!claim_subject_person_id_fkey(full_name)").eq("subject_account_id", account.id).neq("status", "archived").limit(100),
    account.parent_account_id ? db.from("account").select("canonical_name").eq("id", account.parent_account_id).maybeSingle() : Promise.resolve({ data: null }),
    db.from("feed_hit").select("source_item(id, title, url)").eq("account_hint_id", account.id).order("found_at", { ascending: false }).limit(20),
    keywordOverride(db),
  ]);
  const facts = z.array(claimRow).parse(claims.data ?? []);
  const proven = facts.filter((c) => (c.confidence_override ?? c.confidence) === "verified");
  const known = proven.map((c) => `${factSentence({ claimType: c.claim_type, accountName: account.canonical_name, personName: c.person?.full_name ?? null, value: c.value, stage: c.stage, eventDate: null, datePrecision: null })} (proven)`);
  const has = (t: string) => proven.some((c) => c.claim_type === t);
  const gaps = [
    !has("dock_deployment") ? "Docks: does the agency use a drone dock, which maker, how many, where?" : null,
    !has("stage") ? "Stage: pilot, procurement, deployed, expanded or ended, with the words that date it?" : null,
    !has("tender") && !has("grant") ? "Money: a tender, a budget line or a grant?" : null,
    !has("person_role") ? "Champion: a named person with a drone-programme role?" : null,
  ].filter((g): g is string => g !== null);
  const { data: mentioned } = await db.from("mention").select("source_item(id, title, url)").eq("resolved_account_id", account.id).limit(20);
  const seen = new Map<string, { id: string; title: string; url: string }>();
  for (const r of [...((pages.data ?? []) as unknown as { source_item: { id: string; title: string | null; url: string } | null }[]), ...((mentioned ?? []) as unknown as { source_item: { id: string; title: string | null; url: string } | null }[])]) {
    if (r.source_item && !seen.has(r.source_item.id)) seen.set(r.source_item.id, { id: r.source_item.id, title: r.source_item.title ?? r.source_item.url, url: r.source_item.url });
  }
  const queries = await templateQueriesFor(db, account, override);
  return {
    account: { id: account.id, name: account.canonical_name, nativeName: account.native_name, country: account.country_code, language: languageForAgency(account.country_code, account.native_name), domain: account.domain, parent: (parent.data as { canonical_name: string } | null)?.canonical_name ?? null },
    known,
    gaps,
    knownPages: [...seen.values()].slice(0, 30),
    suggestedQueries: queries.map((q) => q.query),
  };
}

/** Runs the research agent for one agency (service role for the tools; the trace lands in ai_run / ai_run_step). */
export async function researchAccount(input: { accountId: string; playbook: Playbook; trigger: "job" | "ui" }): Promise<ResearchRunResult> {
  const db = jobDb();
  const { data: account } = await db.from("account").select("id, canonical_name, native_name, country_code, domain, parent_account_id").eq("id", input.accountId).is("merged_into_id", null).maybeSingle();
  if (!account) return { runId: null, status: "failed", message: "Unknown agency.", steps: 0, savedItemIds: [], proposals: 0, kundliVersion: null, costUsd: 0, stop: "error" };
  const [feedId, on, fcOn, context] = await Promise.all([watchFeedId(db, account), newsOn(db), firecrawlOn(db), researchContext(db, account)]);
  // autoRead off: the research run reads its saved pages itself at the end (in budget); reading on save too read every page twice.
  const ctx: SaveContext = { db, feedId, runId: null, accountHintId: account.id, accountHintName: account.canonical_name, language: context.account.language, country: account.country_code, tier: "strong", isPrimaryPublisher: false, judge: false, autoRead: false };
  return runResearch(db, { accountId: account.id, playbook: input.playbook, trigger: input.trigger, context, tools: researchTools(ctx, context.account.language, account.country_code), newsOn: on, firecrawlOn: fcOn });
}

// ---------------------------------------------------------------------------
// Discovery: "Ask the researcher" (P10c). A plan first, then runs in the background.
// ---------------------------------------------------------------------------
export type AskResult = { ok: true; plan: AskPlan; countries: CountryPlan[]; batches: number; costUsd: number; notes: string[] } | { ok: false; message: string };

/** One model call turns the request into a plan; regions expand to countries here (never by the model). */
export async function planResearch(request: string): Promise<AskResult> {
  const db = jobDb();
  const parsed = await parseAsk(db, request);
  if ("error" in parsed) return { ok: false, message: parsed.error };
  const plan = parsed.plan;
  const codes = plan.region ? (regionCountries(plan.region) ?? plan.countries) : plan.countries;
  const countries = planCountries(codes.map((c) => c.toUpperCase()));
  const notes: string[] = [];
  if (plan.mode === "discover" && countries.length === 0) notes.push("No country could be read from the request; name a country, a region or a city.");
  const english = countries.filter((c) => !c.nativeKeywords);
  if (english.length) notes.push(`English queries for ${english.map((c) => c.name).join(", ")} (no native word list yet).`);
  const caps = await import("@/modules/extraction/server").then((m) => m.loadDiscoveryCaps(db));
  return { ok: true, plan, countries, batches: batchCountries(countries, caps.discoverCountriesPerRun).length, costUsd: parsed.costUsd, notes };
}

async function discoveryFeedId(db: Db, country: string): Promise<string> {
  const { data: existing } = await db.from("feed").select("id").eq("kind", "topic").eq("source_url", `discovery:${country}`).maybeSingle();
  if (existing?.id) return existing.id;
  const { data, error } = await db.rpc("create_feed", { p_kind: "topic", p_lane: "news", p_name: `Discovery: ${country}`, p_country: country, p_language: languageFor(country, null), p_enabled: false, p_source_url: `discovery:${country}`, p_note: "Pages the researcher found for this country (Ask). Never scheduled." });
  if (error || !data) throw new Error(`Could not create the discovery feed for ${country}: ${error?.message ?? "no id"}`);
  return data;
}

function discoveryTools(db: Db): DiscoveryTools {
  const fc = firecrawlConfig();
  const feeds = new Map<string, string>();
  const ctxFor = async (country: string, tier: "primary" | "strong"): Promise<SaveContext> => {
    const feedId = feeds.get(country) ?? (await discoveryFeedId(db, country));
    feeds.set(country, feedId);
    return { db, feedId, runId: null, accountHintId: null, accountHintName: null, language: languageFor(country, null), country, tier, isPrimaryPublisher: tier === "primary", judge: false, autoRead: false };
  };
  return {
    webSearch: async (query, language, country) => {
      if (!fc) throw new Error("Firecrawl is not configured (FIRECRAWL_API_KEY).");
      const r = await webSearch(fc, { query, lang: language, country, limit: 10 });
      return { results: r.results, costUsd: r.costUsd };
    },
    tenderSearch: async (country) => {
      const res = await tenderSearchTed({ country, sinceYyyymmdd: sinceDate(365), limit: 25 });
      return {
        summary: `${res.total} notices`,
        count: res.total,
        pages: res.pages.map((p) => ({ url: p.url, title: p.title })),
        save: async () => {
          const ctx = await ctxFor(country, "primary");
          const ids: string[] = [];
          for (const p of res.pages.slice(0, 10)) {
            const r = await saveRendered(ctx, p);
            if (r.kind === "saved" && r.created) ids.push(r.itemId);
          }
          return { savedItemIds: ids, costUsd: 0 };
        },
      };
    },
    openAndSave: async (url, country) => {
      const ctx = await ctxFor(country, "strong");
      const r = await openAndSave(ctx, url);
      if (r.kind === "saved") return { itemId: r.itemId, created: r.created, title: r.title, reason: null, costUsd: r.costUsd };
      if (r.kind === "known") return { itemId: r.itemId, created: false, title: null, reason: null, costUsd: 0 };
      return { itemId: null, created: false, title: null, reason: r.reason, costUsd: 0 };
    },
  };
}

/** Runs the discovery for a list of countries, in batches of the cap, one after another. Call it from `after()`. */
export async function discoverCountries(input: { goal: string; countries: CountryPlan[]; trigger: "job" | "ui" }): Promise<DiscoveryResult[]> {
  const db = createAdminClient();
  const override = await keywordOverride(db);
  const caps = await import("@/modules/extraction/server").then((m) => m.loadDiscoveryCaps(db));
  const tools = discoveryTools(db);
  const results: DiscoveryResult[] = [];
  for (const batch of batchCountries(input.countries, caps.discoverCountriesPerRun)) {
    const list: DiscoveryCountry[] = batch.map((c) => ({
      ...c,
      queries: [...topicQueries(c.language, c.country, override).map((q) => q.query), ...(c.nativeKeywords ? [] : topicQueries("en", c.country, override).map((q) => q.query))].slice(0, 4),
    }));
    const r = await runDiscovery(db, { goal: input.goal, countries: list, tools, trigger: input.trigger });
    results.push(r);
    if (r.status !== "succeeded" || r.stop === "budget") break;
  }
  return results;
}

// ---------------------------------------------------------------------------
// The Researcher chat (P10d): the same feed tools, called one at a time by the chat model.
// ---------------------------------------------------------------------------
async function chatFeedId(db: Db): Promise<string> {
  const { data: existing } = await db.from("feed").select("id").eq("kind", "topic").eq("source_url", "researcher:chat").maybeSingle();
  if (existing?.id) return existing.id;
  const { data, error } = await db.rpc("create_feed", { p_kind: "topic", p_lane: "news", p_name: "Researcher chat", p_enabled: false, p_source_url: "researcher:chat", p_note: "Pages the Researcher opened in a conversation. Never scheduled." });
  if (error || !data) throw new Error(`Could not create the Researcher chat feed: ${error?.message ?? "no id"}`);
  return data;
}

export type ResearcherWebTools = ResearchTools & { newsOn: boolean; firecrawlOn: boolean };

/**
 * The web tools for the Researcher chat: search (Firecrawl, else Google News when its lane is on), the tender
 * register, open-and-save (our fetch, Firecrawl fallback, the reader runs on every new page) and read a saved
 * page. With an account, pages are saved against its watch feed with the account as hint; otherwise against the
 * "Researcher chat" feed. Service role for the feed rows, like the research agent; nothing else is written.
 */
export async function researcherWebTools(input: { accountId?: string | null; language?: string | null; country?: string | null }): Promise<ResearcherWebTools> {
  const db = jobDb();
  const account = input.accountId
    ? (await db.from("account").select("id, canonical_name, country_code").eq("id", input.accountId).is("merged_into_id", null).maybeSingle()).data
    : null;
  const country = (input.country ?? account?.country_code ?? null)?.toUpperCase() ?? null;
  const language = input.language ?? languageFor(country, null);
  const [feedId, on, fcOn] = await Promise.all([account ? watchFeedId(db, account) : chatFeedId(db), newsOn(db), firecrawlOn(db)]);
  const ctx: SaveContext = { db, feedId, runId: null, accountHintId: account?.id ?? null, accountHintName: account?.canonical_name ?? null, language, country, tier: "strong", isPrimaryPublisher: false, judge: false, autoRead: true };
  return { ...researchTools(ctx, language, country), newsOn: on, firecrawlOn: fcOn };
}

/** Scheduled research: Tier 1/2 agencies with no page in six months, oldest first. */
export async function researchDueAgencies(opts: { limit: number; trigger: "job" | "ui" }): Promise<{ due: number; results: { accountId: string; name: string; result: ResearchRunResult }[] }> {
  const db = jobDb();
  const data = await selectAll((from, to) => db.from("v_account_coverage").select("account_id, canonical_name, tier, last_page_at").in("tier", [1, 2]).order("account_id").range(from, to), { what: "agencies" });
  const cutoff = Date.now() - 182 * 86_400_000;
  const due = ((data ?? []) as { account_id: string; canonical_name: string; last_page_at: string | null }[]).filter((c) => !c.last_page_at || new Date(c.last_page_at).getTime() < cutoff).sort((a, b) => (a.last_page_at ?? "").localeCompare(b.last_page_at ?? ""));
  const results: { accountId: string; name: string; result: ResearchRunResult }[] = [];
  for (const c of due.slice(0, opts.limit)) results.push({ accountId: c.account_id, name: c.canonical_name, result: await researchAccount({ accountId: c.account_id, playbook: "find-dock-evidence", trigger: opts.trigger }) });
  return { due: due.length, results };
}

// ---------------------------------------------------------------------------
// Reads for the screens (the person's client).
// ---------------------------------------------------------------------------
const formatDate = (iso: string | null | undefined) =>
  iso ? new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "UTC" }).format(new Date(iso)) : null;

export type ResearchStepRow = { no: number; tool: string; input: string; resultCount: number | null; savedItemIds: string[]; skipped: number; why: string | null };
export type ResearchRunRow = {
  id: string;
  kind: "research" | "discovery";
  goal: string | null;
  accountId: string | null;
  accountName: string | null;
  startedOn: string;
  /** ISO time, for "the run this approval started". */
  startedAt: string;
  status: "running" | "succeeded" | "failed" | "skipped";
  by: string | null;
  trigger: "job" | "ui" | "eval";
  costUsd: number | null;
  proposals: number;
  /** Distinct pages the run saved or found already saved. */
  pagesSaved: number;
  /** AI suggestions on those pages (any status), counted from the suggestions themselves, not the run's tally. */
  suggestions: number;
  error: string | null;
  steps: ResearchStepRow[];
};

const runRow = z.object({ id: z.uuid(), step: z.string(), goal: z.string().nullable(), account_id: z.uuid().nullable(), started_at: z.string(), status: z.enum(["running", "succeeded", "failed", "skipped"]), trigger: z.enum(["job", "ui", "eval"]), cost_usd: z.coerce.number().nullable(), proposals_created: z.number().int(), error: z.string().nullable(), created_by: z.uuid().nullable(), account: z.object({ canonical_name: z.string() }).nullable() });
const stepRow = z.object({ ai_run_id: z.uuid(), step_no: z.number().int(), tool: z.string(), input: z.string().nullable(), result_count: z.number().int().nullable(), saved_item_ids: z.array(z.uuid()), skipped: z.unknown(), why_next: z.string().nullable() });

export async function listResearchRuns(opts: { accountId?: string; limit?: number } = {}): Promise<ResearchRunRow[]> {
  await requireUser();
  const supabase = await createClient();
  let q = supabase.from("ai_run").select("id, step, goal, account_id, started_at, status, trigger, cost_usd, proposals_created, error, created_by, account:account(canonical_name)").in("step", ["research", "discovery"]).order("started_at", { ascending: false }).limit(Math.min(opts.limit ?? 20, 100));
  if (opts.accountId) q = q.eq("account_id", opts.accountId);
  const [{ data, error }, users] = await Promise.all([q, listAppUsers()]);
  if (error) throw new Error(`Could not load research runs: ${error.message}`);
  const runs = z.array(runRow).parse(data ?? []);
  const ids = runs.map((r) => r.id);
  const { data: steps } = ids.length ? await supabase.from("ai_run_step").select("ai_run_id, step_no, tool, input, result_count, saved_item_ids, skipped, why_next").in("ai_run_id", ids).order("step_no") : { data: [] };
  const byRun = new Map<string, ResearchStepRow[]>();
  for (const s of z.array(stepRow).parse(steps ?? [])) {
    const list = byRun.get(s.ai_run_id) ?? [];
    list.push({ no: s.step_no, tool: s.tool, input: s.input ?? "", resultCount: s.result_count, savedItemIds: s.saved_item_ids, skipped: Array.isArray(s.skipped) ? s.skipped.length : 0, why: s.why_next });
    byRun.set(s.ai_run_id, list);
  }
  const pagesOf = new Map(runs.map((r) => [r.id, [...new Set((byRun.get(r.id) ?? []).flatMap((s) => s.savedItemIds))]]));
  const allPages = [...new Set([...pagesOf.values()].flat())];
  const answers = await selectIn(allPages, (chunk, from, to) => supabase.from("research_answer").select("source_item_id").in("source_item_id", chunk).order("id").range(from, to), { what: "the runs' suggestions", cap: 100_000 });
  const perPage = new Map<string, number>();
  for (const a of answers ?? []) perPage.set(a.source_item_id, (perPage.get(a.source_item_id) ?? 0) + 1);
  return runs.map((r) => ({
    id: r.id,
    kind: r.step === "discovery" ? "discovery" : "research",
    goal: r.goal,
    accountId: r.account_id,
    accountName: r.account?.canonical_name ?? null,
    startedOn: formatDate(r.started_at) ?? "",
    startedAt: r.started_at,
    status: r.status,
    by: r.created_by ? (users.find((u) => u.id === r.created_by)?.display_name ?? "a teammate") : null,
    trigger: r.trigger,
    costUsd: r.cost_usd,
    proposals: r.proposals_created,
    pagesSaved: pagesOf.get(r.id)?.length ?? 0,
    suggestions: (pagesOf.get(r.id) ?? []).reduce((n, id) => n + (perPage.get(id) ?? 0), 0),
    error: r.error,
    steps: byRun.get(r.id) ?? [],
  }));
}

export type AccountResearchView = {
  accountId: string;
  lastResearchedOn: string | null;
  runs: ResearchRunRow[];
  kundli: { version: number; createdOn: string; markdown: string; pages: number } | null;
  canRun: boolean;
  newsOn: boolean;
  /** AI suggestions on this account waiting for review. */
  pendingReview: number;
  /** Names on pages found for this account (research or news alerts) that are not linked to any account yet. */
  unlinkedNames: UnlinkedName[];
};

export type UnlinkedName = { name: string; nameEnglish: string | null; mentionIds: string[]; pages: number; parked: number };

/** Pending names (proposed / review) on pages saved for this account, grouped by spelling, with their parked suggestions. */
async function unlinkedNamesFor(supabase: Awaited<ReturnType<typeof createClient>>, accountId: string): Promise<UnlinkedName[]> {
  const { data: hits } = await supabase.from("feed_hit").select("source_item_id").eq("account_hint_id", accountId).limit(500);
  const items = [...new Set((hits ?? []).map((h) => h.source_item_id))];
  if (items.length === 0) return [];
  const { data: mentions } = await supabase.from("mention").select("id, raw_text, normalised_text, source_item_id, context").eq("entity_kind", "account").in("resolution", ["proposed", "review"]).in("source_item_id", items).limit(500);
  const list = mentions ?? [];
  if (list.length === 0) return [];
  const parked = await selectIn(list.map((m) => m.id), (chunk, from, to) => supabase.from("research_answer").select("mention_id").eq("status", "proposed").in("mention_id", chunk).order("id").range(from, to), { what: "the suggestions waiting for these names", cap: 100_000 });
  const parkedOf = new Map<string, number>();
  for (const p of parked ?? []) if (p.mention_id) parkedOf.set(p.mention_id, (parkedOf.get(p.mention_id) ?? 0) + 1);
  const groups = new Map<string, UnlinkedName & { items: Set<string> }>();
  for (const m of list) {
    const ctx = (m.context ?? {}) as { nameEnglish?: unknown };
    const key = m.normalised_text ?? m.raw_text.toLowerCase();
    const g = groups.get(key) ?? { name: m.raw_text, nameEnglish: typeof ctx.nameEnglish === "string" ? ctx.nameEnglish : null, mentionIds: [], pages: 0, parked: 0, items: new Set<string>() };
    g.mentionIds.push(m.id);
    if (m.source_item_id) g.items.add(m.source_item_id);
    g.parked += parkedOf.get(m.id) ?? 0;
    groups.set(key, g);
  }
  return [...groups.values()]
    .map(({ items: pages, ...g }) => ({ ...g, pages: pages.size, nameEnglish: g.nameEnglish && g.nameEnglish.toLowerCase() !== g.name.toLowerCase() ? g.nameEnglish : null }))
    .sort((a, b) => b.pages - a.pages || b.parked - a.parked);
}

export async function getAccountResearch(accountId: string): Promise<AccountResearchView> {
  const user = await requireUser();
  const supabase = await createClient();
  const [{ data: v }, runs, { data: k }, { data: sw }, { count: pending }, unlinkedNames] = await Promise.all([
    supabase.from("v_account_research").select("last_research_at").eq("account_id", accountId).maybeSingle(),
    listResearchRuns({ accountId, limit: 5 }),
    supabase.from("kundli_doc").select("version, created_at, body_md, source_item_ids").eq("account_id", accountId).order("version", { ascending: false }).limit(1).maybeSingle(),
    supabase.from("job_switch").select("job, enabled").in("job", ["feeds", "feed_news"]),
    supabase.from("research_answer").select("id", { count: "exact", head: true }).eq("account_id", accountId).eq("status", "proposed"),
    unlinkedNamesFor(supabase, accountId),
  ]);
  return {
    accountId,
    lastResearchedOn: formatDate((v?.last_research_at as string | null) ?? null),
    runs,
    kundli: k ? { version: k.version, createdOn: formatDate(k.created_at) ?? "", markdown: k.body_md, pages: k.source_item_ids.length } : null,
    canRun: user.tokenRole === "approver" || user.tokenRole === "admin",
    newsOn: (sw ?? []).every((s) => s.enabled),
    pendingReview: pending ?? 0,
    unlinkedNames,
  };
}
