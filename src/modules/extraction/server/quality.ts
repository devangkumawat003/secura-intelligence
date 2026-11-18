import "server-only";
import { z } from "zod";
import { createAdminClient } from "@/shared/supabase/admin";
import { postSlackAlert } from "@/shared/slack";
import { AI_FEATURE_WORDS } from "@/shared/ui/words";
import { decidePauses, type DecisionRow, type PauseScope } from "../rules/auto-pause";
import { undoRatePause } from "../rules/auto-accept";
import type { Db } from "./db";
import { evalReader, loadPromptVersion, readerGate, storedReaderScore } from "./eval";
import { aiProviderConfig, modelFor, AI_RUN_STEPS, type AiStep } from "./provider";
import { loadAiBudget, loadAiUsage } from "./worker";

/**
 * The AI quality jobs (P11a):
 *  - `ai_quality` (daily, FR-AIC-10): acceptance per source and per AI step
 *    over the last `pauseAfterDays` days; under `pauseBelowAcceptance` with
 *    enough decisions → the switch goes off (set_ai_switch as the job,
 *    audited), an alert is raised and posted to Slack. An approver resumes
 *    it with the same switch in Settings › AI.
 *  - `ai_drift` (monthly, PRD 15.2): the live reader prompt re-runs the test
 *    set; scoring lower than its recorded score on any gate line raises a
 *    drift alert. The recorded score is not overwritten (it is the gate's
 *    baseline).
 * Both take job_begin's lock, write job_run, and honour their kill switch.
 */
export const AI_QUALITY_JOB = "ai_quality";
export const AI_DRIFT_JOB = "ai_drift";

export type QualityJobResult = { outcome: "succeeded" | "failed" | "disabled" | "already_running" | "skipped"; message: string; paused: string[] };

const decisionRow = z.object({
  // S-local-51: an automatic accept a person undid counts as a rejection here.
  status: z.enum(["accepted", "edited", "rejected", "undone"]).transform((v) => (v === "undone" ? ("rejected" as const) : v)),
  decided_at: z.string(),
  run: z.object({ step: z.string() }).nullable(),
  page: z.object({ source_id: z.uuid().nullable() }).nullable(),
});

async function loadDecisions(db: Db, sinceIso: string): Promise<DecisionRow[]> {
  const out: DecisionRow[] = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await db
      .from("research_answer")
      .select("status, decided_at, run:ai_run!research_answer_ai_run_fkey(step), page:source_item(source_id)")
      .eq("origin", "ai")
      .neq("status", "proposed")
      .gte("decided_at", sinceIso)
      .order("decided_at")
      .range(from, from + 999);
    if (error) throw new Error(`decisions: ${error.message}`);
    for (const r of z.array(decisionRow).parse(data)) {
      if (!r.run) continue;
      out.push({ status: r.status, decidedAt: r.decided_at, step: r.run.step, sourceId: r.page?.source_id ?? null });
    }
    if ((data ?? []).length < 1000) return out;
  }
}

const stepLabel = (key: string) => ((AI_RUN_STEPS as readonly string[]).includes(key) ? AI_FEATURE_WORDS[key as AiStep].label : key);

async function begin(db: Db, job: string) {
  const res = await db.rpc("job_begin", { p_job: job });
  const claim = res.data?.[0];
  if (res.error || !claim) throw new Error(`Could not start ${job}: ${res.error?.message ?? "no claim"}`);
  return claim;
}

/** Undo rate of reviewed Auto-accept batches over the window; above `pauseAboveUndoRate` → switch auto_accept off, alert, Slack. */
async function checkUndoRate(db: Db, budget: { pauseAfterDays: number; pauseMinDecisions: number }, now: Date, runId: string): Promise<string | null> {
  const { data: rule } = await db.from("rule_version").select("params").eq("rule", "ai_budget").eq("program", "dfr").is("valid_to", null).order("version", { ascending: false }).limit(1).maybeSingle();
  const limit = z.object({ pauseAboveUndoRate: z.number().min(0).max(1) }).safeParse(rule?.params ?? {});
  if (!limit.success) return null;
  const since = new Date(now.getTime() - budget.pauseAfterDays * 86_400_000).toISOString();
  const [batches, master] = await Promise.all([
    db.from("auto_accept_batch").select("review_state, reviewed_at").neq("review_state", "pending").gte("reviewed_at", since).limit(10_000),
    db.from("job_switch").select("enabled").eq("job", "auto_accept").maybeSingle(),
  ]);
  if (batches.error) throw new Error(`auto-accept batches: ${batches.error.message}`);
  const rows = (batches.data ?? []).flatMap((b) => (b.reviewed_at && (b.review_state === "kept" || b.review_state === "undone") ? [{ reviewedAt: b.reviewed_at, state: b.review_state as "kept" | "undone" }] : []));
  const d = undoRatePause(rows, { ...budget, pauseAboveUndoRate: limit.data.pauseAboveUndoRate }, now, master.data?.enabled === false);
  if (!d.pause) return null;
  const sw = await db.rpc("set_job_switch", { p_job: "auto_accept", p_enabled: false, p_reason: `Paused automatically: ${d.why} (owner decision 23)` });
  if (sw.error) throw new Error(`set_job_switch auto_accept: ${sw.error.message}`);
  await db.rpc("raise_ai_alert", { p_kind: "auto_pause", p_scope: "step", p_key: "auto_accept", p_detail: { label: "Auto-accept", why: d.why, rate: d.rate, decided: d.reviewed, approved: d.reviewed - d.undone }, p_job_run_id: runId });
  await postSlackAlert(`Secura Intelligence paused Auto-accept: ${d.why}. An approver can switch it back on in Settings.`);
  return `Auto-accept: ${d.why}`;
}

export async function runAiQualityJob(now = new Date()): Promise<QualityJobResult> {
  const db = createAdminClient();
  const claim = await begin(db, AI_QUALITY_JOB);
  if (claim.outcome === "already_running") return { outcome: "already_running", message: "The AI quality check is already running.", paused: [] };
  if (claim.outcome === "disabled" || !claim.run_id) return { outcome: "disabled", message: "The AI quality check is switched off.", paused: [] };
  const runId = claim.run_id;
  try {
    const budget = await loadAiBudget(db);
    const since = new Date(now.getTime() - budget.pauseAfterDays * 86_400_000).toISOString();
    const [decisions, switches] = await Promise.all([loadDecisions(db, since), db.from("ai_switch").select("scope, key, enabled")]);
    if (switches.error) throw new Error(`switches: ${switches.error.message}`);
    const off = new Set((switches.data ?? []).filter((s) => !s.enabled).map((s) => `${s.scope}:${s.key}`));
    const pauses = decidePauses(decisions, budget, now, (scope, key) => off.has(`${scope}:${key}`)).filter((d) => d.pause);

    const sourceIds = pauses.filter((p) => p.scope === "source").map((p) => p.key);
    const names = new Map<string, string>();
    if (sourceIds.length) {
      const { data } = await db.from("source").select("id, name").in("id", sourceIds);
      for (const s of data ?? []) names.set(s.id, s.name);
    }
    const label = (scope: PauseScope, key: string) => (scope === "source" ? `Source "${names.get(key) ?? key}"` : `AI feature "${stepLabel(key)}"`);

    const paused: string[] = [];
    for (const p of pauses) {
      const sw = await db.rpc("set_ai_switch", { p_scope: p.scope, p_key: p.key, p_enabled: false, p_reason: `Paused automatically: ${p.why} (FR-AIC-10)` });
      if (sw.error) throw new Error(`set_ai_switch ${p.scope}:${p.key}: ${sw.error.message}`);
      await db.rpc("raise_ai_alert", { p_kind: "auto_pause", p_scope: p.scope, p_key: p.key, p_detail: { label: label(p.scope, p.key), why: p.why, rate: p.rate, decided: p.decided, approved: p.approved }, p_job_run_id: runId });
      paused.push(`${label(p.scope, p.key)}: ${p.why}`);
      await postSlackAlert(`Secura Intelligence paused ${label(p.scope, p.key)}: ${p.why}. An approver can resume it in Settings › AI features.`);
    }
    // Owner decision 23 (S-local-51): Auto-accept pauses itself when people undo too much.
    const undo = await checkUndoRate(db, budget, now, runId);
    if (undo) paused.push(undo);
    await db.rpc("job_finish", { p_run_id: runId, p_status: "succeeded", p_rows_in: decisions.length, p_rows_out: paused.length, p_error: paused.length ? paused.join(" | ") : undefined });
    return { outcome: "succeeded", message: paused.length ? `Paused ${paused.length}: ${paused.join("; ")}` : `Checked ${decisions.length} decisions: nothing to pause.`, paused };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    await db.rpc("job_finish", { p_run_id: runId, p_status: "failed", p_error: message });
    return { outcome: "failed", message, paused: [] };
  }
}

export async function runDriftJob(): Promise<QualityJobResult> {
  const provider = aiProviderConfig();
  if (!provider.config) return { outcome: "skipped", message: provider.reason, paused: [] };
  const db = createAdminClient();
  const claim = await begin(db, AI_DRIFT_JOB);
  if (claim.outcome === "already_running") return { outcome: "already_running", message: "The drift check is already running.", paused: [] };
  if (claim.outcome === "disabled" || !claim.run_id) return { outcome: "disabled", message: "The drift check is switched off.", paused: [] };
  const runId = claim.run_id;
  const finish = (status: "succeeded" | "failed", out: number, error?: string) => db.rpc("job_finish", { p_run_id: runId, p_status: status, p_rows_in: 1, p_rows_out: out, p_error: error });
  try {
    const [budget, usage, live] = await Promise.all([loadAiBudget(db), loadAiUsage(db), loadPromptVersion(db, "reader", null)]);
    if (!live?.eval_score) {
      await finish("succeeded", 0, "skipped: the live reader prompt has no recorded score (run npm run eval)");
      return { outcome: "skipped", message: "The live reader prompt has no recorded score yet: run npm run eval once.", paused: [] };
    }
    if (usage.monthUsd >= budget.monthlyUsd) {
      await finish("succeeded", 0, "skipped: monthly AI budget used");
      return { outcome: "skipped", message: "This month's AI budget is used up; the drift check waits.", paused: [] };
    }
    const model = modelFor(provider.config, "reader", live.model);
    if (!model) throw new Error("No reader model.");
    const score = await evalReader(provider.config, model, live.body);
    const gate = readerGate(score, live.eval_score);
    const now = storedReaderScore(score);
    if (!gate.ok) {
      await db.rpc("raise_ai_alert", { p_kind: "drift", p_scope: "step", p_key: "reader", p_detail: { label: `${live.label} scores lower than when it went live`, why: gate.why.join("; "), recorded: live.eval_score, now }, p_job_run_id: runId });
      await postSlackAlert(`Secura Intelligence drift check: ${live.label} scores lower than its recorded score (${gate.why.join("; ")}). See Settings › AI › Monitoring.`);
    }
    await finish("succeeded", gate.ok ? 0 : 1, gate.ok ? undefined : gate.why.join("; "));
    return { outcome: "succeeded", message: gate.ok ? `${live.label} still scores as recorded.` : `Drift: ${gate.why.join("; ")}`, paused: [] };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    await finish("failed", 0, message);
    return { outcome: "failed", message, paused: [] };
  }
}
