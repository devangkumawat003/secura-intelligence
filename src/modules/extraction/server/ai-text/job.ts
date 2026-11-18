import "server-only";
import { createAdminClient } from "@/shared/supabase/admin";
import type { AiTextStep } from "../../rules/ai-text";
import type { Db } from "../db";
import { aiProviderConfig } from "../provider";
import { loadAiBudget, loadAiUsage } from "../worker";
import { writeAiText } from "./generate";

/**
 * The `ai_text` job (V7-10, S-local-43): rebuilds AI text fields whose input
 * hash (the accepted facts they rest on) changed. Job rules: kill switch
 * (job_switch `ai_text`, job_begin takes the lock and writes job_run), AI
 * switches per step (all → step), the monthly budget, and at most
 * `ai_budget.pagesPerJob` model calls per run. Order: Priority signals, then
 * other signals, Account Briefs (Tier 1 first), contacts, editions,
 * countries, then campaign contacts' personal fields (never an approved
 * one). These are texts, not proposals: they never add to the review queue,
 * so the queue limit does not apply. No transaction is held during a call.
 */
export const AI_TEXT_JOB = "ai_text";

export type AiTextJobResult =
  | { outcome: "off" | "disabled" | "already_running" | "paused"; message: string }
  | { outcome: "succeeded" | "failed"; message: string; written: number; checked: number; costUsd: number; failures: string[] };

const SCAN = 80;

async function candidates(db: Db, step: AiTextStep): Promise<string[]> {
  switch (step) {
    case "signal_summary": {
      const { data, error } = await db.from("v_signal").select("signal_key, priority").eq("reviewed", true).not("account_id", "is", null).order("priority", { ascending: false }).order("occurred_at", { ascending: false, nullsFirst: false }).limit(SCAN);
      if (error) throw new Error(`signals: ${error.message}`);
      return (data ?? []).map((r) => r.signal_key ?? "").filter(Boolean);
    }
    case "account_brief": {
      const { data, error } = await db.from("v_dfr_account_profile").select("account_id").gt("claim_count", 0).order("tier", { ascending: true, nullsFirst: false }).order("last_claim_at", { ascending: false, nullsFirst: false }).limit(SCAN);
      if (error) throw new Error(`accounts: ${error.message}`);
      return (data ?? []).map((r) => r.account_id ?? "").filter(Boolean);
    }
    case "contact_summary": {
      const { data, error } = await db.from("champion").select("person_id, updated_at").not("contact_status", "is", null).neq("contact_status", "not_relevant").order("updated_at", { ascending: false }).limit(SCAN);
      if (error) throw new Error(`contacts: ${error.message}`);
      return [...new Set((data ?? []).map((r) => r.person_id))];
    }
    case "event_why_go": {
      const [p, a] = await Promise.all([db.from("event_presence").select("edition_id").neq("review_status", "undone").limit(500), db.from("event_appearance").select("edition_id").neq("review_status", "undone").limit(500)]);
      return [...new Set([...(p.data ?? []), ...(a.data ?? [])].map((r) => r.edition_id))].slice(0, SCAN);
    }
    case "country_summary": {
      const { data, error } = await db.from("country_fact").select("country").eq("status", "accepted").limit(1000);
      if (error) throw new Error(`country facts: ${error.message}`);
      return [...new Set((data ?? []).map((r) => r.country.toUpperCase()))];
    }
    case "personal_fields": {
      const { data, error } = await db.from("campaign_contact").select("id, personal_status, campaign:campaign_id(status)").is("removed_at", null).or("personal_status.is.null,personal_status.eq.proposed").limit(SCAN);
      if (error) throw new Error(`campaign contacts: ${error.message}`);
      return (data ?? []).filter((r) => ["draft", "ready"].includes((r.campaign as { status?: string } | null)?.status ?? "")).map((r) => r.id);
    }
  }
}

const ORDER: AiTextStep[] = ["signal_summary", "account_brief", "contact_summary", "event_why_go", "country_summary", "personal_fields"];

export async function runAiTextJob(opts: { trigger: "job" | "ui"; maxCalls?: number }): Promise<AiTextJobResult> {
  const provider = aiProviderConfig();
  if (!provider.config) return { outcome: "off", message: provider.reason };
  const db = createAdminClient();
  const begin = await db.rpc("job_begin", { p_job: AI_TEXT_JOB });
  const claim = begin.data?.[0];
  if (begin.error || !claim) return { outcome: "failed", message: `Could not start: ${begin.error?.message ?? "no claim"}`, written: 0, checked: 0, costUsd: 0, failures: [] };
  if (claim.outcome === "already_running") return { outcome: "already_running", message: "An AI text run is already going." };
  if (claim.outcome === "disabled" || !claim.run_id) return { outcome: "disabled", message: "The AI text job is switched off." };
  const runId = claim.run_id;
  const finish = (status: "succeeded" | "failed", rowsIn: number, rowsOut: number, error?: string) => db.rpc("job_finish", { p_run_id: runId, p_status: status, p_rows_in: rowsIn, p_rows_out: rowsOut, p_error: error });

  let written = 0;
  let checked = 0;
  let calls = 0;
  let costUsd = 0;
  const failures: string[] = [];
  try {
    const [budget, usage] = await Promise.all([loadAiBudget(db), loadAiUsage(db)]);
    if (usage.monthUsd >= budget.monthlyUsd) {
      await finish("succeeded", 0, 0, `stopped: budget (this month ${usage.monthUsd.toFixed(2)} USD of ${budget.monthlyUsd})`);
      return { outcome: "paused", message: `This month's AI budget is used up (${usage.monthUsd.toFixed(2)} of ${budget.monthlyUsd} USD).` };
    }
    const all = await db.from("ai_switch").select("enabled").eq("scope", "all").eq("key", "").maybeSingle();
    if (all.data && !all.data.enabled) {
      await finish("succeeded", 0, 0, "paused: all AI is switched off");
      return { outcome: "paused", message: "All AI is switched off in Settings › AI agent." };
    }
    const maxCalls = Math.min(opts.maxCalls ?? budget.pagesPerJob, budget.pagesPerJob);
    let monthUsd = usage.monthUsd;
    for (const step of ORDER) {
      if (calls >= maxCalls) break;
      const on = await db.rpc("ai_enabled", { p_step: step });
      if (!on.data) continue;
      let keys: string[];
      try {
        keys = await candidates(db, step);
      } catch (err) {
        failures.push(`${step}: ${err instanceof Error ? err.message : String(err)}`);
        continue;
      }
      for (const key of keys) {
        if (calls >= maxCalls || monthUsd >= budget.monthlyUsd) break;
        checked++;
        try {
          const r = await writeAiText(db, step, key, { trigger: "job", config: provider.config, checkBudget: false });
          if (r.status === "written") {
            calls++;
            written++;
            costUsd += r.costUsd;
            monthUsd += r.costUsd;
          } else if (r.status === "failed") {
            calls++;
            failures.push(`${step} ${key}: ${r.message}`);
          } else if (r.status === "off" || r.status === "budget") break;
        } catch (err) {
          failures.push(`${step} ${key}: ${err instanceof Error ? err.message : String(err)}`);
        }
      }
    }
    const status = failures.length > 0 && written === 0 && calls > 0 ? "failed" : "succeeded";
    await finish(status, checked, written, failures.length ? failures.slice(0, 5).join(" | ") : undefined);
    return { outcome: status, message: `Checked ${checked}, wrote ${written} AI text${written === 1 ? "" : "s"}, ${costUsd.toFixed(3)} USD.`, written, checked, costUsd, failures };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    await finish("failed", checked, written, message);
    return { outcome: "failed", message: `The AI text job failed: ${message}`, written, checked, costUsd, failures: [message] };
  }
}
