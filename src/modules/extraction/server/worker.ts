import "server-only";
import { z } from "zod";
import { createAdminClient } from "@/shared/supabase/admin";
import type { Db } from "./db";
import { aiProviderConfig, AiOffError } from "./provider";
import { readPage, type ReadPageResult } from "./reader";
import { verifyPage } from "./verifier";

/**
 * The extraction worker (P10a): reads the oldest unread saved pages with the
 * page reader, then the second reviewer. Job rules: kill switches (ai_switch:
 * all / step / source), one run at a time (job_begin on `ai_extract`), a
 * job_run row, per-run and monthly budgets (rule_version ai_budget), and a
 * pause above the open-proposal limit (FR-AIC-10, PROPOSED 200). No
 * transaction is held during a model call. A model failure never blocks a
 * manual action: the page simply stays unread (FR-AIC-11).
 */
export const AI_EXTRACT_JOB = "ai_extract";

export const aiBudgetSchema = z.object({
  perRunUsd: z.number().nonnegative().default(0.5),
  monthlyUsd: z.number().nonnegative().default(50),
  maxOpenProposals: z.number().int().positive().default(200),
  pauseBelowAcceptance: z.number().min(0).max(1).default(0.7),
  pauseAfterDays: z.number().int().positive().default(14),
  pauseMinDecisions: z.number().int().positive().default(10),
  pagesPerJob: z.number().int().positive().max(200).default(20),
});
export type AiBudget = z.infer<typeof aiBudgetSchema>;

export async function loadAiBudget(db: Db): Promise<AiBudget> {
  const now = new Date().toISOString();
  const { data } = await db
    .from("rule_version")
    .select("params")
    .eq("rule", "ai_budget")
    .eq("program", "dfr")
    .lte("valid_from", now)
    .or(`valid_to.is.null,valid_to.gt.${now}`)
    .order("version", { ascending: false })
    .limit(1)
    .maybeSingle();
  const parsed = aiBudgetSchema.safeParse(data?.params ?? {});
  return parsed.success ? parsed.data : aiBudgetSchema.parse({});
}

const usageSchema = z.object({ monthUsd: z.coerce.number(), openProposals: z.coerce.number(), runsToday: z.coerce.number(), acceptance30d: z.coerce.number().nullable() });
export type AiUsage = z.infer<typeof usageSchema>;

export async function loadAiUsage(db: Db): Promise<AiUsage> {
  const { data, error } = await db.rpc("ai_usage");
  if (error) throw new Error(`ai_usage: ${error.message}`);
  return usageSchema.parse(data);
}

export type ExtractJobResult =
  | { outcome: "off" | "disabled" | "already_running" | "paused"; message: string }
  | { outcome: "succeeded" | "failed"; message: string; pages: number; proposals: number; verified: number; costUsd: number; failures: string[] };

export async function runExtractJob(opts: { trigger: "job" | "ui"; limit?: number }): Promise<ExtractJobResult> {
  const provider = aiProviderConfig();
  if (!provider.config) return { outcome: "off", message: provider.reason };
  const db = createAdminClient();

  const begin = await db.rpc("job_begin", { p_job: AI_EXTRACT_JOB });
  const claim = begin.data?.[0];
  if (begin.error || !claim) return { outcome: "failed", message: `Could not start: ${begin.error?.message ?? "no claim"}`, pages: 0, proposals: 0, verified: 0, costUsd: 0, failures: [] };
  if (claim.outcome === "already_running") return { outcome: "already_running", message: "An AI reading run is already going." };
  if (claim.outcome === "disabled" || !claim.run_id) return { outcome: "disabled", message: "The AI reading job is switched off." };
  const runId = claim.run_id;
  const finish = (status: "succeeded" | "failed", rowsIn: number, rowsOut: number, error?: string) =>
    db.rpc("job_finish", { p_run_id: runId, p_status: status, p_rows_in: rowsIn, p_rows_out: rowsOut, p_error: error });

  try {
    const [budget, usage, allOn] = await Promise.all([loadAiBudget(db), loadAiUsage(db), db.rpc("ai_enabled", { p_step: "reader" })]);
    if (!allOn.data) {
      await finish("succeeded", 0, 0, "paused: the page reader is switched off");
      return { outcome: "paused", message: "The page reader is switched off in Settings › AI." };
    }
    if (usage.openProposals >= budget.maxOpenProposals) {
      await finish("succeeded", 0, 0, `paused: ${usage.openProposals} AI proposals wait for review (limit ${budget.maxOpenProposals})`);
      return { outcome: "paused", message: `${usage.openProposals} AI proposals already wait for review (limit ${budget.maxOpenProposals}). Review some first.` };
    }
    if (usage.monthUsd >= budget.monthlyUsd) {
      await finish("succeeded", 0, 0, `stopped: budget (this month ${usage.monthUsd.toFixed(2)} USD of ${budget.monthlyUsd})`);
      return { outcome: "paused", message: `This month's AI budget is used up (${usage.monthUsd.toFixed(2)} of ${budget.monthlyUsd} USD).` };
    }

    const { data: queue, error } = await db.from("v_ai_reader_queue").select("source_item_id").limit(Math.min(opts.limit ?? budget.pagesPerJob, budget.pagesPerJob));
    if (error) throw new Error(`queue: ${error.message}`);
    const pages = (queue ?? []).map((r) => r.source_item_id).filter((id): id is string => !!id);

    let proposals = 0;
    let verified = 0;
    let costUsd = 0;
    const failures: string[] = [];
    let open = usage.openProposals;
    for (const itemId of pages) {
      if (open >= budget.maxOpenProposals) break;
      let read: ReadPageResult;
      try {
        read = await readPage(db, itemId, { config: provider.config, trigger: opts.trigger });
      } catch (err) {
        if (err instanceof AiOffError) break;
        failures.push(`${itemId}: ${err instanceof Error ? err.message : String(err)}`);
        continue;
      }
      costUsd += read.costUsd;
      proposals += read.proposals;
      open += read.proposals;
      if (read.status === "failed") failures.push(`${itemId}: ${read.message}`);
      if (read.costUsd > budget.perRunUsd) failures.push(`${itemId}: the reading cost ${read.costUsd.toFixed(3)} USD, over the per-run budget of ${budget.perRunUsd}`);
      if (read.status === "succeeded" && read.proposals > 0) {
        try {
          const v = await verifyPage(db, itemId, { config: provider.config, trigger: opts.trigger });
          costUsd += v.costUsd;
          proposals += v.missedProposed;
          if (v.status === "succeeded") verified++;
          else if (v.status === "failed") failures.push(`${itemId} (second reader): ${v.message}`);
        } catch (err) {
          if (!(err instanceof AiOffError)) failures.push(`${itemId} (second reader): ${err instanceof Error ? err.message : String(err)}`);
        }
      }
    }
    const status = failures.length > 0 && failures.length === pages.length && pages.length > 0 ? "failed" : "succeeded";
    await finish(status, pages.length, proposals, failures.length ? failures.slice(0, 5).join(" | ") : undefined);
    return {
      outcome: status,
      message: `Read ${pages.length} page${pages.length === 1 ? "" : "s"}: ${proposals} proposal${proposals === 1 ? "" : "s"}, ${verified} checked by the second reader, ${costUsd.toFixed(3)} USD.`,
      pages: pages.length,
      proposals,
      verified,
      costUsd,
      failures,
    };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    await finish("failed", 0, 0, message);
    return { outcome: "failed", message: `The AI reading job failed: ${message}`, pages: 0, proposals: 0, verified: 0, costUsd: 0, failures: [message] };
  }
}
