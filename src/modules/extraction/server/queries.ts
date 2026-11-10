import "server-only";
import { z } from "zod";
import { listAppUsers } from "@/modules/admin/server";
import { requireUser } from "@/shared/auth/session";
import { createClient } from "@/shared/supabase/server";
import { AI_FEATURE_WORDS, SETTINGS_WORDS } from "@/shared/ui/words";
import { AI_RUN_STEPS, aiProviderConfig, type AiStep } from "./provider";
import type { AiRunsPage, AiRunView, AiSettingsView, AiSwitchView, PromptVersionView } from "./types";
import { loadAiBudget, loadAiUsage } from "./worker";

const STEPS: readonly AiStep[] = AI_RUN_STEPS;
export const STEP_WORDS: Record<AiStep, string> = Object.fromEntries(AI_RUN_STEPS.map((k) => [k, AI_FEATURE_WORDS[k].label])) as Record<AiStep, string>;

const formatDate = (iso: string | null | undefined) =>
  iso ? new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(new Date(iso)) : null;
const formatDateTime = (iso: string) =>
  new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "UTC" }).format(new Date(iso)) + " UTC";

const switchRow = z.object({ scope: z.enum(["all", "step", "source"]), key: z.string(), enabled: z.boolean(), changed_by: z.uuid().nullable(), changed_at: z.string() });
const evalScore = z.object({ precision: z.number(), recall: z.number(), quotesFound: z.number(), overstated: z.number(), cases: z.number() });
const kundliChecks = z.object({ gatePassed: z.boolean(), why: z.array(z.string()).catch([]), trials: z.number().catch(0) });
const promptRow = z.object({
  id: z.uuid(),
  step: z.enum(AI_RUN_STEPS),
  version: z.number().int(),
  label: z.string(),
  status: z.enum(["draft", "live", "retired"]),
  model: z.string().nullable(),
  body: z.string(),
  eval_score: z.unknown(),
  eval_at: z.string().nullable(),
  approved_by: z.uuid().nullable(),
  approved_at: z.string().nullable(),
  owner_reviewed_by: z.uuid().nullable(),
  owner_reviewed_at: z.string().nullable(),
  note: z.string().nullable(),
  created_at: z.string(),
});
const runRow = z.object({
  id: z.uuid(),
  step: z.enum(AI_RUN_STEPS),
  status: z.enum(["running", "succeeded", "failed", "skipped"]),
  model: z.string(),
  trigger: z.enum(["job", "ui", "eval"]),
  proposals_created: z.number().int(),
  dropped: z.unknown(),
  tokens_in: z.number().int().nullable(),
  tokens_out: z.number().int().nullable(),
  cost_usd: z.coerce.number().nullable(),
  error: z.string().nullable(),
  started_at: z.string(),
  prompt: z.object({ label: z.string() }).nullable(),
  page: z.object({ id: z.uuid(), title: z.string().nullable(), url: z.string() }).nullable(),
  account: z.object({ canonical_name: z.string() }).nullable(),
});

/** Settings › AI: provider, switches, budget and usage, last runs, prompt versions. */
export async function getAiSettings(): Promise<AiSettingsView> {
  const user = await requireUser();
  const supabase = await createClient();
  const provider = aiProviderConfig();
  const [switches, prompts, queue, users, budget, usage] = await Promise.all([
    supabase.from("ai_switch").select("scope, key, enabled, changed_by, changed_at"),
    supabase.from("prompt_version").select("id, step, version, label, status, model, body, eval_score, eval_at, approved_by, approved_at, owner_reviewed_by, owner_reviewed_at, note, created_at").order("step").order("version", { ascending: false }),
    supabase.from("v_ai_reader_queue").select("source_item_id", { count: "exact", head: true }),
    listAppUsers(),
    loadAiBudget(supabase),
    loadAiUsage(supabase),
  ]);
  if (switches.error) throw new Error(`Could not load the AI switches: ${switches.error.message}`);
  if (prompts.error) throw new Error(`Could not load the prompts: ${prompts.error.message}`);
  const name = (id: string | null) => (id ? (users.find((u) => u.id === id)?.display_name ?? "a teammate") : null);

  const rows = z.array(switchRow).parse(switches.data);
  const sw = (scope: "all" | "step", key: string): AiSwitchView => {
    const r = rows.find((x) => x.scope === scope && x.key === key);
    return {
      scope,
      key,
      label: scope === "all" ? SETTINGS_WORDS.allFeatures : STEP_WORDS[key as AiStep],
      hint: scope === "all" ? SETTINGS_WORDS.allFeaturesHint : (AI_FEATURE_WORDS[key as AiStep]?.hint ?? null),
      enabled: r?.enabled ?? true,
      changedBy: name(r?.changed_by ?? null),
      changedOn: r ? formatDate(r.changed_at) : null,
    };
  };
  const switchViews: AiSwitchView[] = [sw("all", ""), ...STEPS.filter((s) => s !== "account_brief").map((s) => sw("step", s))];

  const promptViews: PromptVersionView[] = z.array(promptRow).parse(prompts.data).map((p) => {
    const score = evalScore.safeParse(p.eval_score);
    const checks = kundliChecks.safeParse(p.eval_score);
    return {
      id: p.id,
      step: p.step,
      version: p.version,
      label: p.label,
      status: p.status,
      model: p.model,
      body: p.body,
      evalScore: score.success ? score.data : null,
      checks: !score.success && checks.success ? { passed: checks.data.gatePassed, why: checks.data.why, trials: checks.data.trials } : null,
      reviewedBy: name(p.owner_reviewed_by),
      reviewedOn: formatDate(p.owner_reviewed_at),
      evalOn: formatDate(p.eval_at),
      approvedBy: name(p.approved_by),
      approvedOn: formatDate(p.approved_at),
      note: p.note,
      createdOn: formatDate(p.created_at) ?? "",
    };
  });

  return {
    provider: provider.config
      ? { on: true, reason: null, baseUrl: provider.config.baseUrl, models: provider.config.models }
      : { on: false, reason: provider.reason, baseUrl: null, models: {} },
    switches: switchViews,
    budget: { perRunUsd: budget.perRunUsd, monthlyUsd: budget.monthlyUsd, maxOpenProposals: budget.maxOpenProposals, pagesPerJob: budget.pagesPerJob },
    usage,
    queue: queue.count ?? 0,
    prompts: promptViews,
    canSwitch: user.tokenRole === "approver" || user.tokenRole === "admin",
    canGoLive: user.tokenRole === "admin",
  };
}

const RUN_SELECT =
  "id, step, status, model, trigger, proposals_created, dropped, tokens_in, tokens_out, cost_usd, error, started_at, prompt:prompt_version(label), page:source_item(id, title, url), account:account(canonical_name)";
export const AI_RUNS_PAGE_SIZE = 25;
const runsFilter = z.object({
  page: z.coerce.number().int().min(1).catch(1),
  step: z.enum(AI_RUN_STEPS).optional().catch(undefined),
  status: z.enum(["running", "succeeded", "failed", "skipped"]).optional().catch(undefined),
});

/** Settings › AI › Logs: AI runs, newest first, 25 per page, filtered by feature and status (filters from the URL). */
export async function getAiRuns(input: { page?: string; step?: string; status?: string }): Promise<AiRunsPage> {
  await requireUser();
  const f = runsFilter.parse(input);
  const supabase = await createClient();
  const from = (f.page - 1) * AI_RUNS_PAGE_SIZE;
  let q = supabase.from("ai_run").select(RUN_SELECT, { count: "exact" }).order("started_at", { ascending: false });
  if (f.step) q = q.eq("step", f.step);
  if (f.status) q = q.eq("status", f.status);
  const { data, error, count } = await q.range(from, from + AI_RUNS_PAGE_SIZE - 1);
  if (error) throw new Error(`Could not load the AI runs: ${error.message}`);
  const rows: AiRunView[] = z.array(runRow).parse(data).map((r) => ({
    id: r.id,
    step: r.step,
    status: r.status,
    model: r.model,
    promptLabel: r.prompt?.label ?? null,
    page: r.page ? { id: r.page.id, title: r.page.title ?? r.page.url, url: r.page.url } : null,
    accountName: r.account?.canonical_name ?? null,
    trigger: r.trigger,
    proposals: r.proposals_created,
    dropped: Array.isArray(r.dropped) ? r.dropped.length : 0,
    tokensIn: r.tokens_in,
    tokensOut: r.tokens_out,
    costUsd: r.cost_usd,
    error: r.error,
    startedAt: formatDateTime(r.started_at),
  }));
  return { rows, total: count ?? rows.length, page: f.page, pageSize: AI_RUNS_PAGE_SIZE, step: f.step ?? null, status: f.status ?? null };
}
