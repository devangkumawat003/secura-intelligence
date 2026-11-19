import "server-only";
import fs from "node:fs";
import path from "node:path";
import { checkKundliDoc, KUNDLI_JSON_SCHEMA, kundliOutputSchema, kundliSystemPrompt, kundliUserMessage } from "../../rules/kundli-doc";
import { agentCapsSchema, agentStopReason, availableTools, PLAYBOOKS, RESEARCH_STEP_JSON_SCHEMA, researchStepSchema, type AgentCaps, type AgentUsage, type Playbook, type ResearchStep, type ResearchTool } from "../../rules/research-step";
import type { Db } from "../db";
import { livePrompt } from "../prompts";
import { aiProviderConfig, chatJson, modelFor, type AiProviderConfig } from "../provider";
import { readAndVerify } from "../read-and-verify";
import { beginRun, finishRun } from "../runs";
import { loadAiBudget, loadAiUsage } from "../worker";

/**
 * The research agent (P10b, owner decision 10): one agency, one playbook, a
 * loop of at most N steps. Each turn the model picks ONE step (strict JSON);
 * the tools are injected by the caller (the collectors module owns the
 * feeds' tools), so this file holds the loop, the caps and the trace only.
 * The agent saves pages and leaves a trace; the page reader then proposes
 * answers from the saved pages; a person decides. For the `kundli` playbook
 * the run ends with the dossier, every fact line citing a saved page.
 */
export type ToolResult = { summary: string; count: number; savedItemIds?: string[]; skipped?: { url: string; reason: string }[]; costUsd?: number };

export type ResearchTools = {
  /** `recent`: the past year only. */
  webSearch(query: string, opts?: { recent?: boolean }): Promise<ToolResult>;
  newsSearch(query: string): Promise<ToolResult>;
  siteSearch(query: string): Promise<ToolResult>;
  tenderSearch(words: string): Promise<ToolResult>;
  openAndSave(url: string): Promise<ToolResult>;
  readSaved(itemId: string): Promise<ToolResult>;
  /** The saved text of a page, for the Kundli. */
  pageText(itemId: string): Promise<{ title: string | null; url: string; text: string } | null>;
};

export type ResearchContext = {
  account: { id: string; name: string; nativeName: string | null; country: string | null; language: string; domain: string | null; parent: string | null };
  known: string[];
  gaps: string[];
  knownPages: { id: string; title: string; url: string }[];
  suggestedQueries: string[];
};

export type ResearchRunResult = {
  runId: string | null;
  status: "succeeded" | "failed" | "skipped";
  message: string;
  steps: number;
  savedItemIds: string[];
  proposals: number;
  kundliVersion: number | null;
  costUsd: number;
  stop: string;
};

const PLAYBOOK_DIR = path.join(process.cwd(), "src", "modules", "extraction", "playbooks");
export function playbookText(name: Playbook): string {
  const file = path.join(PLAYBOOK_DIR, `${name}.md`);
  return fs.existsSync(file) ? fs.readFileSync(file, "utf8") : `# Playbook: ${name}\n(no playbook file)`;
}
export const isPlaybook = (s: string): s is Playbook => (PLAYBOOKS as readonly string[]).includes(s);

async function loadCaps(db: Db): Promise<AgentCaps> {
  const now = new Date().toISOString();
  const { data } = await db.from("rule_version").select("params").eq("rule", "ai_budget").eq("program", "dfr").lte("valid_from", now).or(`valid_to.is.null,valid_to.gt.${now}`).order("version", { ascending: false }).limit(1).maybeSingle();
  const parsed = agentCapsSchema.safeParse(data?.params ?? {});
  return parsed.success ? parsed.data : agentCapsSchema.parse({});
}

function contextText(ctx: ResearchContext, tools: ResearchTool[], caps: AgentCaps, usage: AgentUsage): string {
  const a = ctx.account;
  return [
    `## Agency`,
    `${a.name}${a.nativeName && a.nativeName !== a.name ? ` (${a.nativeName})` : ""}${a.parent ? `, part of ${a.parent}` : ""} · country ${a.country ?? "?"} · language ${a.language}${a.domain ? ` · website ${a.domain}` : ""}`,
    ``,
    `## Already known (accepted facts)`,
    ctx.known.length ? ctx.known.map((k) => `- ${k}`).join("\n") : "- nothing yet",
    ``,
    `## Open questions`,
    ctx.gaps.length ? ctx.gaps.map((g) => `- ${g}`).join("\n") : "- none: every question has a proven fact",
    ``,
    `## Known pages (already saved; do not open again; read_saved takes the id)`,
    ctx.knownPages.length ? ctx.knownPages.map((p) => `- ${p.id} · ${p.title} · ${p.url}`).join("\n") : "- none",
    ``,
    `## Suggested starting queries`,
    ctx.suggestedQueries.map((q) => `- ${q}`).join("\n"),
    ``,
    `## Available tools now: ${tools.join(", ")}`,
    `## Caps: ${caps.agentMaxSteps} steps, ${caps.agentMaxSearches} searches, ${caps.agentMaxPages} pages. Used: ${usage.steps} steps, ${usage.searches} searches, ${usage.pages} pages.`,
  ].join("\n");
}

export async function runResearch(
  db: Db,
  input: { accountId: string; playbook: Playbook; trigger: "job" | "ui"; context: ResearchContext; tools: ResearchTools; newsOn: boolean; firecrawlOn?: boolean },
): Promise<ResearchRunResult> {
  const none = (status: "skipped" | "failed", message: string): ResearchRunResult => ({ runId: null, status, message, steps: 0, savedItemIds: [], proposals: 0, kundliVersion: null, costUsd: 0, stop: status });
  const provider = aiProviderConfig();
  if (!provider.config) return none("skipped", provider.reason);
  const [on, budget, usage0, caps] = await Promise.all([db.rpc("ai_enabled", { p_step: "research" }), loadAiBudget(db), loadAiUsage(db), loadCaps(db)]);
  if (!on.data) return none("skipped", "The research assistant is switched off in Settings › AI.");
  if (usage0.monthUsd >= budget.monthlyUsd) return none("skipped", `This month's AI budget is used up (${usage0.monthUsd.toFixed(2)} of ${budget.monthlyUsd} USD).`);
  const prompt = await livePrompt(db, "research");
  const model = modelFor(provider.config, "research", prompt.model);
  if (!model) return none("skipped", "AI is not set up for this step. An admin sets it in Settings \u203a AI features.");
  const runId = await beginRun(db, { step: "research", promptVersionId: prompt.id, model, accountId: input.accountId, trigger: input.trigger });
  const system = `${prompt.body}\n\n## Playbook\n${playbookText(input.playbook)}`;
  const tools = availableTools({ newsOn: input.newsOn, firecrawlOn: input.firecrawlOn ?? false });
  const usage: AgentUsage = { steps: 0, searches: 0, pages: 0, costUsd: 0 };
  const trace: string[] = [];
  const saved: string[] = [];
  const readIds = new Set(input.context.knownPages.map((p) => p.id));
  let tokensIn = 0;
  let tokensOut = 0;
  let stop = "stop";
  let stepNo = 0;

  const record = async (tool: string, stepInput: string, r: ToolResult, why: string) => {
    stepNo += 1;
    await db.rpc("ai_run_add_step", { p_run_id: runId, p_step_no: stepNo, p_tool: tool, p_input: stepInput, p_result_count: r.count, p_saved_item_ids: r.savedItemIds ?? [], p_skipped: r.skipped ?? [], p_why_next: why, p_cost_usd: r.costUsd ?? undefined });
  };

  try {
    for (;;) {
      const capBefore = agentStopReason(caps, usage, null);
      if (capBefore) {
        stop = capBefore;
        break;
      }
      const user = `${contextText(input.context, tools, caps, usage)}\n\n## Trace so far\n${trace.length ? trace.join("\n") : "(nothing yet)"}\n\nChoose the next step (one of the available tools, or stop).`;
      const res = await chatJson(provider.config, { model, system, user, schemaName: "research_step", schema: RESEARCH_STEP_JSON_SCHEMA, maxTokens: 300, timeoutMs: 90_000 }, (raw) => researchStepSchema.parse(raw));
      tokensIn += res.tokensIn;
      tokensOut += res.tokensOut;
      usage.costUsd += res.costUsd;
      usage.steps += 1;
      const step: ResearchStep = res.json;
      if (step.tool === "stop") {
        await record("stop", "", { summary: "stopped", count: 0 }, step.why);
        stop = "stop";
        break;
      }
      if (!tools.includes(step.tool)) {
        trace.push(`Step ${usage.steps}: ${step.tool} is not available (the lane is switched off).`);
        await record(step.tool, step.input, { summary: "not available", count: 0 }, step.why);
        continue;
      }
      const cap = agentStopReason(caps, usage, step.tool);
      if (cap) {
        stop = cap;
        break;
      }
      let r: ToolResult;
      try {
        r = await runTool(input.tools, step, usage, saved, readIds);
      } catch (err) {
        r = { summary: `failed: ${err instanceof Error ? err.message : String(err)}`, count: 0 };
      }
      usage.costUsd += r.costUsd ?? 0;
      trace.push(`Step ${usage.steps}: ${step.tool}(${step.input}) → ${r.summary}`);
      await record(step.tool, step.input, r, step.why);
    }

    // The page reader on what was saved (in budget), so the agency's review fills up.
    let proposals = 0;
    for (const itemId of saved.slice(0, caps.agentReadPages)) {
      const read = await readAndVerify(db, itemId, { config: provider.config, trigger: input.trigger }).catch(() => null);
      if (read?.status === "succeeded") {
        proposals += read.proposals;
        usage.costUsd += read.costUsd;
      }
    }

    // The Kundli: from the pages read and saved, cited or dropped.
    let kundliVersion: number | null = null;
    if (input.playbook === "kundli") {
      kundliVersion = await writeKundli(db, provider.config, model, input, [...new Set([...saved, ...readIds])], runId, usage, (ti, to) => {
        tokensIn += ti;
        tokensOut += to;
      });
    }
    await finishRun(db, runId, { status: "succeeded", tokensIn, tokensOut, costUsd: usage.costUsd, proposals });
    const message = `${usage.steps} step${usage.steps === 1 ? "" : "s"}, ${saved.length} page${saved.length === 1 ? "" : "s"} saved, ${proposals} answer${proposals === 1 ? "" : "s"} proposed${kundliVersion ? `, Kundli v${kundliVersion} written` : ""}. ${stopWords(stop)}`;
    return { runId, status: "succeeded", message, steps: usage.steps, savedItemIds: saved, proposals, kundliVersion, costUsd: usage.costUsd, stop };
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    await finishRun(db, runId, { status: "failed", tokensIn, tokensOut, costUsd: usage.costUsd, error: msg });
    return { runId, status: "failed", message: `Failed after ${usage.steps} steps: ${msg}`, steps: usage.steps, savedItemIds: saved, proposals: 0, kundliVersion: null, costUsd: usage.costUsd, stop: "error" };
  }
}

const stopWords = (stop: string) =>
  ({ stop: "Stopped: every question has a page or nothing more was found.", steps_cap: "Stopped: step cap.", searches_cap: "Stopped: search cap.", pages_cap: "Stopped: pages cap.", budget: "Stopped: budget for this run." })[stop] ?? `Stopped: ${stop}.`;

async function runTool(tools: ResearchTools, step: ResearchStep, usage: AgentUsage, saved: string[], readIds: Set<string>): Promise<ToolResult> {
  switch (step.tool) {
    case "web_search":
      usage.searches += 1;
      return tools.webSearch(step.input);
    case "news_search":
      usage.searches += 1;
      return tools.newsSearch(step.input);
    case "site_search":
      usage.searches += 1;
      return tools.siteSearch(step.input);
    case "tender_search":
      usage.searches += 1;
      return tools.tenderSearch(step.input);
    case "open_and_save": {
      usage.pages += 1;
      const r = await tools.openAndSave(step.input);
      for (const id of r.savedItemIds ?? []) {
        if (!readIds.has(id)) saved.push(id);
        readIds.add(id);
      }
      return r;
    }
    case "read_saved":
      return tools.readSaved(step.input);
    case "stop":
      return { summary: "stopped", count: 0 };
  }
}

async function writeKundli(
  db: Db,
  config: AiProviderConfig,
  model: string,
  input: { accountId: string; context: ResearchContext; tools: ResearchTools },
  pageIds: string[],
  runId: string,
  usage: AgentUsage,
  addTokens: (ti: number, to: number) => void,
): Promise<number | null> {
  const pages: { id: string; title: string | null; url: string; text: string }[] = [];
  for (const id of pageIds.slice(0, 8)) {
    const p = await input.tools.pageText(id);
    if (p) pages.push({ id, title: p.title, url: p.url, text: p.text.slice(0, 5000) });
  }
  if (pages.length === 0) return null;
  // The Kundli has its own switch in Settings › AI (FR-AIC-5).
  const on = await db.rpc("ai_enabled", { p_step: "kundli" });
  if (on.data === false) return null;
  // The Kundli prompt is its own versioned prompt (prompts/kundli/v1.md), live only through the gate (P11a).
  const kundliPrompt = await livePrompt(db, "kundli");
  const system = kundliSystemPrompt(kundliPrompt.body, new Date().toISOString().slice(0, 10));
  const user = kundliUserMessage(input.context.account, input.context.known, pages);
  const kundliModel = kundliPrompt.model ?? model;
  const res = await chatJson(config, { model: kundliModel, system, user, schemaName: "kundli", schema: KUNDLI_JSON_SCHEMA, maxTokens: 4000, timeoutMs: 180_000 }, (raw) => kundliOutputSchema.parse(raw));
  addTokens(res.tokensIn, res.tokensOut);
  usage.costUsd += res.costUsd;
  // Every citation must be a page of this run and every quoted passage must be on the page it cites (Phase 7).
  const checked = checkKundliDoc(res.json.markdown, pages);
  const { data, error } = await db.rpc("save_kundli_doc", { p_account_id: input.accountId, p_body_md: checked.markdown, p_source_item_ids: checked.cited, p_ai_run_id: runId, p_playbook: "kundli", p_model: kundliModel, p_prompt_version: kundliPrompt.label });
  if (error || !data) throw new Error(`save_kundli_doc: ${error?.message ?? "no id"}`);
  const { data: row } = await db.from("kundli_doc").select("version").eq("id", data).single();
  return row?.version ?? null;
}
