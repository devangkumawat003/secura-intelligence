import "server-only";
import { z } from "zod";
import { listAppUsers } from "@/modules/admin/server";
import { requireUser } from "@/shared/auth/session";
import { createClient } from "@/shared/supabase/server";
import { AI_FEATURE_WORDS, AI_MONITORING_WORDS as W } from "@/shared/ui/words";
import { AI_RUN_STEPS, type AiStep } from "./provider";
import { loadAiBudget } from "./worker";

/**
 * Settings › AI › Monitoring (P11a): approval rate of AI suggestions by
 * prompt version, fact type and source (PRD 3.3), open and recent alerts
 * (FR-AIC-10, 15.2 drift check), each live prompt's test-set score, and what
 * is switched off.
 */
export const MONITORING_WEEKS = 4;
const REASONS = ["wrong_entity", "not_in_text", "overstated", "outdated", "irrelevant", "duplicate"] as const;
type Reason = (typeof REASONS)[number];

export type ApprovalRow = { key: string; label: string; decided: number; approved: number; rejected: number; rate: number; topReason: string | null };
export type AlertView = { id: string; kind: string; label: string; why: string | null; raisedOn: string; resolvedBy: string | null; resolvedOn: string | null; note: string | null };
export type ScoreView = { label: string; step: string; evalOn: string | null; reader: { precision: number; recall: number; quotesFound: number; overstated: number; inventedDates: number; cases: number } | null; checks: { passed: boolean; why: string[]; trials: number } | null };
export type AiMonitoringView = {
  windowDays: number;
  threshold: { pct: number; days: number; min: number };
  byPrompt: ApprovalRow[];
  byFactType: ApprovalRow[];
  bySource: ApprovalRow[];
  alerts: AlertView[];
  scores: ScoreView[];
  off: { label: string; changedBy: string | null; changedOn: string | null }[];
  canResolve: boolean;
};

const fmt = (iso: string | null | undefined) => (iso ? new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(new Date(iso)) : null);

const acceptanceRow = z.object({
  prompt_label: z.string().nullable(),
  step: z.string(),
  question: z.string(),
  source_id: z.uuid().nullable(),
  source_name: z.string().nullable(),
  decided: z.number(),
  accepted: z.number(),
  edited: z.number(),
  rejected: z.number(),
  rejected_wrong_entity: z.number(),
  rejected_not_in_text: z.number(),
  rejected_overstated: z.number(),
  rejected_outdated: z.number(),
  rejected_irrelevant: z.number(),
  rejected_duplicate: z.number(),
});
type Acc = z.infer<typeof acceptanceRow>;

export function groupApproval(rows: readonly Acc[], keyOf: (r: Acc) => { key: string; label: string }): ApprovalRow[] {
  const m = new Map<string, { label: string; decided: number; approved: number; rejected: number; reasons: Record<Reason, number> }>();
  for (const r of rows) {
    const k = keyOf(r);
    const t = m.get(k.key) ?? { label: k.label, decided: 0, approved: 0, rejected: 0, reasons: Object.fromEntries(REASONS.map((x) => [x, 0])) as Record<Reason, number> };
    t.decided += r.decided;
    t.approved += r.accepted + r.edited;
    t.rejected += r.rejected;
    for (const x of REASONS) t.reasons[x] += r[`rejected_${x}`];
    m.set(k.key, t);
  }
  return [...m.entries()]
    .map(([key, t]) => {
      const top = REASONS.filter((x) => t.reasons[x] > 0).sort((a, b) => t.reasons[b] - t.reasons[a])[0];
      return { key, label: t.label, decided: t.decided, approved: t.approved, rejected: t.rejected, rate: t.decided ? t.approved / t.decided : 1, topReason: top ? W.reasons[top] : null };
    })
    .sort((a, b) => a.rate - b.rate || b.decided - a.decided);
}

const readerScore = z.object({ precision: z.number(), recall: z.number(), quotesFound: z.number(), overstated: z.number(), inventedDates: z.number().catch(0), cases: z.number().catch(0) });
const kundliChecks = z.object({ gatePassed: z.boolean(), why: z.array(z.string()).catch([]), trials: z.number().catch(0) });
const alertRow = z.object({ id: z.uuid(), kind: z.string(), detail: z.unknown(), raised_at: z.string(), resolved_by: z.uuid().nullable(), resolved_at: z.string().nullable(), resolved_note: z.string().nullable() });
const alertDetail = z.object({ label: z.string().catch(""), why: z.string().nullable().catch(null) }).catch({ label: "", why: null });

export async function getAiMonitoring(): Promise<AiMonitoringView> {
  const user = await requireUser();
  const supabase = await createClient();
  const since = new Date(Date.now() - MONITORING_WEEKS * 7 * 86_400_000).toISOString().slice(0, 10);
  const [acc, alerts, prompts, switches, users, budget] = await Promise.all([
    supabase.from("v_ai_acceptance").select("prompt_label, step, question, source_id, source_name, decided, accepted, edited, rejected, rejected_wrong_entity, rejected_not_in_text, rejected_overstated, rejected_outdated, rejected_irrelevant, rejected_duplicate").gte("week", since).limit(1000),
    supabase.from("ai_alert").select("id, kind, detail, raised_at, resolved_by, resolved_at, resolved_note").order("raised_at", { ascending: false }).limit(20),
    supabase.from("prompt_version").select("label, step, eval_score, eval_at").eq("status", "live").order("step"),
    supabase.from("ai_switch").select("scope, key, enabled, changed_by, changed_at").eq("enabled", false),
    listAppUsers(),
    loadAiBudget(supabase),
  ]);
  for (const r of [acc, alerts, prompts, switches]) if (r.error) throw new Error(`Could not load AI monitoring: ${r.error.message}`);
  const name = (id: string | null) => (id ? (users.find((u) => u.id === id)?.display_name ?? "a teammate") : null);
  const rows = z.array(acceptanceRow).parse(acc.data);
  const factLabel = (q: string) => (q in W.factTypes ? W.factTypes[q as keyof typeof W.factTypes] : q);
  const stepLabel = (s: string) => ((AI_RUN_STEPS as readonly string[]).includes(s) ? AI_FEATURE_WORDS[s as AiStep].label : s);

  const offSources = (switches.data ?? []).filter((s) => s.scope === "source").map((s) => s.key);
  const sourceNames = new Map<string, string>();
  if (offSources.length) {
    const { data } = await supabase.from("source").select("id, name").in("id", offSources);
    for (const s of data ?? []) sourceNames.set(s.id, s.name);
  }

  return {
    windowDays: MONITORING_WEEKS * 7,
    threshold: { pct: Math.round(budget.pauseBelowAcceptance * 100), days: budget.pauseAfterDays, min: budget.pauseMinDecisions },
    byPrompt: groupApproval(rows, (r) => ({ key: r.prompt_label ?? r.step, label: r.prompt_label ? `${stepLabel(r.step)} · ${r.prompt_label}` : stepLabel(r.step) })),
    byFactType: groupApproval(rows, (r) => ({ key: r.question, label: factLabel(r.question) })),
    bySource: groupApproval(rows, (r) => ({ key: r.source_id ?? "none", label: r.source_name ?? W.noSource })),
    alerts: z.array(alertRow).parse(alerts.data).map((a) => {
      const d = alertDetail.parse(a.detail);
      return { id: a.id, kind: a.kind, label: d.label, why: d.why, raisedOn: fmt(a.raised_at) ?? "", resolvedBy: name(a.resolved_by), resolvedOn: fmt(a.resolved_at), note: a.resolved_note };
    }),
    scores: (prompts.data ?? []).map((p) => {
      const r = readerScore.safeParse(p.eval_score);
      const k = kundliChecks.safeParse(p.eval_score);
      return { label: p.label ?? p.step, step: stepLabel(p.step), evalOn: fmt(p.eval_at), reader: r.success ? r.data : null, checks: !r.success && k.success ? { passed: k.data.gatePassed, why: k.data.why, trials: k.data.trials } : null };
    }),
    off: (switches.data ?? []).map((s) => ({
      label: s.scope === "all" ? "All AI features" : s.scope === "step" ? stepLabel(s.key) : `Source "${sourceNames.get(s.key) ?? s.key}"`,
      changedBy: name(s.changed_by) ?? (s.changed_by ? null : "Automatic pause"),
      changedOn: fmt(s.changed_at),
    })),
    canResolve: user.tokenRole === "approver" || user.tokenRole === "admin",
  };
}
