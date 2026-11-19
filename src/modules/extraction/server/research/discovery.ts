import "server-only";
import type { Json } from "@/shared/db/types";
import { DISCOVERY_PICK_JSON_SCHEMA, discoveryCapsSchema, discoveryPickSchema, type DiscoveryCaps } from "../../rules/research-step";
import type { Db } from "../db";
import { livePrompt } from "../prompts";
import { aiProviderConfig, chatJson, modelFor } from "../provider";
import { readAndVerify } from "../read-and-verify";
import { beginRun, finishRun } from "../runs";
import { loadAiBudget, loadAiUsage } from "../worker";

/**
 * A discovery run (P10c): a geography, no account. Per country the code
 * builds the native queries and searches; the model picks which results to
 * open (one call per country, with a reason each); the code saves the pages
 * like a pasted URL and the reader proposes from them; names we do not hold
 * park with their suggestions (S-local-16). Every tool call is a step on the
 * run. Nothing is created and nothing is accepted.
 */
export type DiscoveryCountry = { country: string; name: string; language: string; nativeKeywords: boolean; tenderRegister: boolean; queries: string[] };

export type DiscoveryTools = {
  webSearch(query: string, language: string, country: string): Promise<{ results: { url: string; title: string | null; description: string | null }[]; costUsd: number }>;
  tenderSearch(country: string): Promise<{ summary: string; count: number; pages: { url: string; title: string }[]; save: () => Promise<{ savedItemIds: string[]; costUsd: number }> }>;
  openAndSave(url: string, country: string): Promise<{ itemId: string | null; created: boolean; title: string | null; reason: string | null; costUsd: number }>;
};

export type DiscoveryResult = {
  runId: string | null;
  status: "succeeded" | "failed" | "skipped";
  message: string;
  countries: number;
  searches: number;
  opened: number;
  saved: number;
  known: number;
  proposals: number;
  parkedNames: number;
  costUsd: number;
  stop: string;
};

export async function loadDiscoveryCaps(db: Db): Promise<DiscoveryCaps> {
  const now = new Date().toISOString();
  const { data } = await db.from("rule_version").select("params").eq("rule", "ai_budget").eq("program", "dfr").lte("valid_from", now).or(`valid_to.is.null,valid_to.gt.${now}`).order("version", { ascending: false }).limit(1).maybeSingle();
  const parsed = discoveryCapsSchema.safeParse(data?.params ?? {});
  return parsed.success ? parsed.data : discoveryCapsSchema.parse({});
}

export async function runDiscovery(db: Db, input: { goal: string; countries: DiscoveryCountry[]; tools: DiscoveryTools; trigger: "job" | "ui"; createdBy?: string | null }): Promise<DiscoveryResult> {
  const none = (status: "skipped" | "failed", message: string): DiscoveryResult => ({ runId: null, status, message, countries: 0, searches: 0, opened: 0, saved: 0, known: 0, proposals: 0, parkedNames: 0, costUsd: 0, stop: status });
  const provider = aiProviderConfig();
  if (!provider.config) return none("skipped", provider.reason);
  const [on, budget, usage0, caps] = await Promise.all([db.rpc("ai_enabled", { p_step: "discovery" }), loadAiBudget(db), loadAiUsage(db), loadDiscoveryCaps(db)]);
  if (!on.data) return none("skipped", "Discovery is switched off in Settings › AI.");
  if (usage0.monthUsd >= budget.monthlyUsd) return none("skipped", `This month's AI budget is used up (${usage0.monthUsd.toFixed(2)} of ${budget.monthlyUsd} USD).`);
  const prompt = await livePrompt(db, "discovery");
  const model = modelFor(provider.config, "research", prompt.model);
  if (!model) return none("skipped", "AI is not set up for this step. An admin sets it in Settings \u203a AI features.");
  const countries = input.countries.slice(0, caps.discoverCountriesPerRun);
  const params: Json = { countries: countries.map((c) => c.country), caps: { ...caps } };
  const runId = await beginRun(db, { step: "discovery", promptVersionId: prompt.id, model, trigger: input.trigger, goal: input.goal, params });

  const stats = { countries: 0, searches: 0, opened: 0, saved: 0, known: 0, proposals: 0, costUsd: 0 };
  const parkedNames = new Set<string>();
  const savedIds: string[] = [];
  let tokensIn = 0;
  let tokensOut = 0;
  let stepNo = 0;
  let stop = "done";
  const step = async (tool: string, stepInput: string, resultCount: number, why: string | null, saved: string[] = [], skipped: { url: string; reason: string }[] = [], cost = 0) => {
    stepNo += 1;
    await db.rpc("ai_run_add_step", { p_run_id: runId, p_step_no: stepNo, p_tool: tool, p_input: stepInput, p_result_count: resultCount, p_saved_item_ids: saved, p_skipped: skipped as unknown as Json, p_why_next: why ?? undefined, p_cost_usd: cost || undefined });
  };
  const overBudget = () => caps.discoverPerRunUsd > 0 && stats.costUsd >= caps.discoverPerRunUsd;

  try {
    for (const c of countries) {
      if (overBudget()) {
        stop = "budget";
        break;
      }
      stats.countries += 1;
      // 1. Search (code): the native queries for the country.
      const seen = new Map<string, { url: string; title: string | null; description: string | null }>();
      for (const q of c.queries.slice(0, caps.discoverSearchesPerCountry)) {
        let r: Awaited<ReturnType<DiscoveryTools["webSearch"]>>;
        try {
          r = await input.tools.webSearch(q, c.language, c.country);
        } catch (err) {
          await step("web_search", `${q} (${c.language}, ${c.country})`, 0, `failed: ${err instanceof Error ? err.message : String(err)}`);
          continue;
        }
        stats.searches += 1;
        stats.costUsd += r.costUsd;
        for (const x of r.results) if (!seen.has(x.url)) seen.set(x.url, x);
        await step("web_search", `${q} (${c.language}, ${c.country}${c.nativeKeywords ? "" : ", English fallback"})`, r.results.length, null, [], [], r.costUsd);
      }
      // 2. Pick (model): which results to open, with a reason each.
      const list = [...seen.values()].slice(0, 30);
      let picks: { url: string; why: string }[] = [];
      let note: string | null = null;
      if (list.length) {
        const user = [`Country: ${c.name} (${c.country}), language ${c.language}. You may open up to ${caps.discoverPagesPerCountry} results.`, "", ...list.map((x, i) => `${i + 1}. ${x.title ?? "(no title)"}\n   ${x.url}\n   ${(x.description ?? "").slice(0, 240)}`)].join("\n");
        try {
          const res = await chatJson(provider.config, { model, system: prompt.body, user, schemaName: "discovery_pick", schema: DISCOVERY_PICK_JSON_SCHEMA, maxTokens: 800, timeoutMs: 90_000 }, (raw) => discoveryPickSchema.parse(raw));
          tokensIn += res.tokensIn;
          tokensOut += res.tokensOut;
          stats.costUsd += res.costUsd;
          picks = res.json.open.filter((p) => seen.has(p.url)).slice(0, caps.discoverPagesPerCountry);
          note = res.json.note;
          await step("pick", `${list.length} results for ${c.name}`, picks.length, note ?? (picks.length ? `Opening ${picks.length} page${picks.length === 1 ? "" : "s"}` : "Nothing worth opening"), [], res.json.open.filter((p) => !seen.has(p.url)).map((p) => ({ url: p.url, reason: "not in the results" })), res.costUsd);
        } catch (err) {
          await step("pick", `${list.length} results for ${c.name}`, 0, `the picker failed: ${err instanceof Error ? err.message : String(err)}`);
        }
      } else {
        await step("pick", `no results for ${c.name}`, 0, "Nothing to open");
      }
      // 3. Open and save (code), then the reader proposes (model).
      for (const p of picks) {
        if (overBudget()) {
          stop = "budget";
          break;
        }
        const r = await input.tools.openAndSave(p.url, c.country);
        stats.costUsd += r.costUsd;
        stats.opened += 1;
        if (!r.itemId) {
          await step("open_and_save", p.url, 0, p.why, [], [{ url: p.url, reason: r.reason ?? "not saved" }], r.costUsd);
          continue;
        }
        if (r.created) {
          stats.saved += 1;
          savedIds.push(r.itemId);
        } else stats.known += 1;
        await step("open_and_save", p.url, 1, p.why, [r.itemId], [], r.costUsd);
        if (r.created) {
          const read = await readAndVerify(db, r.itemId, { config: provider.config, trigger: input.trigger }).catch(() => null);
          if (read?.status === "succeeded") {
            stats.proposals += read.proposals;
            stats.costUsd += read.costUsd;
            for (const a of read.agencies) if (a.waiting) parkedNames.add(a.name);
            await step("read", r.title ?? p.url, read.proposals, read.agencies.length ? read.agencies.map((a) => `${a.name}: ${a.proposals} suggestion${a.proposals === 1 ? "" : "s"}${a.waiting ? " (new name, parked)" : a.accountId ? "" : " (not matched)"}`).join("; ") : "no agency named", [], [], read.costUsd);
          }
        }
      }
      if (stop === "budget") break;
      // 4. The tender register for the country (code), saved as primary sources.
      if (c.tenderRegister) {
        try {
          const t = await input.tools.tenderSearch(c.country);
          stats.searches += 1;
          const s = await t.save();
          stats.saved += s.savedItemIds.length;
          stats.costUsd += s.costUsd;
          savedIds.push(...s.savedItemIds);
          await step("tender_search", `drone notices, ${c.name}`, t.count, t.count ? `${s.savedItemIds.length} new notice${s.savedItemIds.length === 1 ? "" : "s"} saved` : "no notices", s.savedItemIds, [], s.costUsd);
          for (const id of s.savedItemIds) {
            const read = await readAndVerify(db, id, { config: provider.config, trigger: input.trigger }).catch(() => null);
            if (read?.status === "succeeded") {
              stats.proposals += read.proposals;
              stats.costUsd += read.costUsd;
              for (const a of read.agencies) if (a.waiting) parkedNames.add(a.name);
            }
          }
        } catch (err) {
          await step("tender_search", `drone notices, ${c.name}`, 0, `failed: ${err instanceof Error ? err.message : String(err)}`);
        }
      }
    }
    if (stop === "done" && countries.length < input.countries.length) stop = "countries_cap";
    await finishRun(db, runId, { status: "succeeded", tokensIn, tokensOut, costUsd: stats.costUsd, proposals: stats.proposals });
    const message = `Searched ${stats.countries} countr${stats.countries === 1 ? "y" : "ies"} (${stats.searches} searches), opened ${stats.opened} pages, saved ${stats.saved} new${stats.known ? ` (${stats.known} already saved)` : ""}; the reader proposed ${stats.proposals} suggestion${stats.proposals === 1 ? "" : "s"}; ${parkedNames.size} new name${parkedNames.size === 1 ? "" : "s"} wait in Match review. ${stop === "budget" ? "Stopped: budget for this run." : stop === "countries_cap" ? `Stopped after ${countries.length} countries (cap); run again for the rest.` : "Done."}`;
    return { runId, status: "succeeded", message, ...stats, parkedNames: parkedNames.size, stop };
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    await finishRun(db, runId, { status: "failed", tokensIn, tokensOut, costUsd: stats.costUsd, proposals: stats.proposals, error: msg });
    return { runId, status: "failed", message: `Failed after ${stats.countries} countries: ${msg}`, ...stats, parkedNames: parkedNames.size, stop: "error" };
  }
}
