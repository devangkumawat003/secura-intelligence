import { z } from "zod";

/**
 * The research agent's contract (P10b, owner decision 10): a small loop with
 * FIXED tools. Each turn the model returns ONE next step as strict JSON; the
 * code runs the tool, appends the result to the trace, and asks again. The
 * model never calls anything itself, never proposes facts, and stops at the
 * first cap. Pure: the schema, the caps and the stop rule.
 */
export const RESEARCH_TOOLS = ["web_search", "news_search", "tender_search", "site_search", "open_and_save", "read_saved", "stop"] as const;
export type ResearchTool = (typeof RESEARCH_TOOLS)[number];

export const PLAYBOOKS = ["find-dock-evidence", "date-a-stage", "find-who-leads", "kundli"] as const;
export type Playbook = (typeof PLAYBOOKS)[number];
export const PLAYBOOK_WORDS: Record<Playbook, string> = {
  "find-dock-evidence": "Find dock evidence",
  "date-a-stage": "Date the stage",
  "find-who-leads": "Find who leads",
  kundli: "Write the Kundli",
};

export const researchStepSchema = z.object({
  tool: z.enum(RESEARCH_TOOLS),
  /** web_search / news_search / site_search: the query; tender_search: words; open_and_save: the URL; read_saved: the page id; stop: empty. */
  input: z.string().max(500),
  /** One sentence: why this step (shown on the Runs screen as "Why next"). */
  why: z.string().max(300),
});
export type ResearchStep = z.infer<typeof researchStepSchema>;

export const RESEARCH_STEP_JSON_SCHEMA: Record<string, unknown> = {
  type: "object",
  additionalProperties: false,
  required: ["tool", "input", "why"],
  properties: {
    tool: { type: "string", enum: [...RESEARCH_TOOLS] },
    input: { type: "string" },
    why: { type: "string" },
  },
};

export const agentCapsSchema = z.object({
  agentMaxSteps: z.number().int().positive().max(40).default(12),
  agentMaxSearches: z.number().int().positive().max(20).default(6),
  agentMaxPages: z.number().int().positive().max(30).default(8),
  agentPerRunUsd: z.number().nonnegative().default(0.5),
  agentReadPages: z.number().int().nonnegative().max(20).default(5),
});
export type AgentCaps = z.infer<typeof agentCapsSchema>;

export type AgentUsage = { steps: number; searches: number; pages: number; costUsd: number };
export type AgentStop = "steps_cap" | "searches_cap" | "pages_cap" | "budget" | null;

/** Which cap, if any, stops the loop before the next step of the given tool. */
export function agentStopReason(caps: AgentCaps, usage: AgentUsage, nextTool: ResearchTool | null): AgentStop {
  if (usage.costUsd >= caps.agentPerRunUsd && caps.agentPerRunUsd > 0) return "budget";
  if (usage.steps >= caps.agentMaxSteps) return "steps_cap";
  if (nextTool === "web_search" || nextTool === "news_search" || nextTool === "tender_search" || nextTool === "site_search") {
    if (usage.searches >= caps.agentMaxSearches) return "searches_cap";
  }
  if (nextTool === "open_and_save" && usage.pages >= caps.agentMaxPages) return "pages_cap";
  return null;
}

/**
 * Which tools the agent may use now: Firecrawl (a paid API under its own terms) gives web_search and site_search;
 * the Google News lane switch governs news_search (NFR-6); the register is always open.
 */
export function availableTools(opts: { newsOn: boolean; firecrawlOn?: boolean }): ResearchTool[] {
  const base: ResearchTool[] = ["tender_search", "open_and_save", "read_saved", "stop"];
  const web: ResearchTool[] = opts.firecrawlOn ? ["web_search", "site_search"] : [];
  const news: ResearchTool[] = opts.newsOn ? ["news_search", ...(opts.firecrawlOn ? [] : (["site_search"] as ResearchTool[]))] : [];
  return [...web, ...news, ...base];
}

/** Discovery runs (a geography, no account): caps from the same ai_budget params. */
export const discoveryCapsSchema = z.object({
  discoverCountriesPerRun: z.number().int().positive().max(40).default(12),
  discoverSearchesPerCountry: z.number().int().positive().max(10).default(3),
  discoverPagesPerCountry: z.number().int().positive().max(20).default(6),
  discoverPerRunUsd: z.number().nonnegative().default(3),
});
export type DiscoveryCaps = z.infer<typeof discoveryCapsSchema>;

/** The URL picker's answer for one country (one model call): which results to open and why. */
export const discoveryPickSchema = z.object({
  open: z.array(z.object({ url: z.string().max(1000), why: z.string().max(300) })).max(20),
  note: z.string().max(300).nullable(),
});
export const DISCOVERY_PICK_JSON_SCHEMA: Record<string, unknown> = {
  type: "object",
  additionalProperties: false,
  required: ["open", "note"],
  properties: {
    open: { type: "array", items: { type: "object", additionalProperties: false, required: ["url", "why"], properties: { url: { type: "string" }, why: { type: "string" } } } },
    note: { type: ["string", "null"] },
  },
};

/** The Ask parser's answer: what the person wants researched, as a plan the screen shows before running. */
export const askPlanSchema = z.object({
  mode: z.enum(["discover", "account"]),
  goal: z.string().max(300),
  region: z.string().max(80).nullable(),
  countries: z.array(z.string().length(2)).max(60),
  city: z.string().max(80).nullable(),
  accountName: z.string().max(200).nullable(),
  playbook: z.enum(PLAYBOOKS).nullable(),
});
export type AskPlan = z.infer<typeof askPlanSchema>;
export const ASK_PLAN_JSON_SCHEMA: Record<string, unknown> = {
  type: "object",
  additionalProperties: false,
  required: ["mode", "goal", "region", "countries", "city", "accountName", "playbook"],
  properties: {
    mode: { type: "string", enum: ["discover", "account"] },
    goal: { type: "string" },
    region: { type: ["string", "null"] },
    countries: { type: "array", items: { type: "string" } },
    city: { type: ["string", "null"] },
    accountName: { type: ["string", "null"] },
    playbook: { type: ["string", "null"], enum: [...PLAYBOOKS, null] },
  },
};
