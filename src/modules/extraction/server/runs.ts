import "server-only";
import type { Json } from "@/shared/db/types";
import type { Db } from "./db";
import type { AnyAiStep } from "./provider";

/** Every proposal's provenance (FR-SIG-10): one ai_run row per call. */
export type DroppedRow = { question: string; field: string; value: string; reason: string; detail?: string | null };

export async function beginRun(
  db: Db,
  input: { step: AnyAiStep; promptVersionId: string | null; model: string; sourceItemId?: string | null; accountId?: string | null; trigger: "job" | "ui" | "eval"; goal?: string | null; params?: Json | null },
): Promise<string> {
  const { data, error } = await db.rpc("ai_run_begin", {
    p_step: input.step,
    // The generated type wants a string; the SQL accepts null (no prompt version for an ad-hoc call).
    p_prompt_version_id: input.promptVersionId ?? (null as unknown as string),
    p_model: input.model,
    p_source_item_id: input.sourceItemId ?? undefined,
    p_account_id: input.accountId ?? undefined,
    p_trigger: input.trigger,
    p_goal: input.goal ?? undefined,
    p_params: input.params ?? undefined,
  });
  if (error || !data) throw new Error(`ai_run_begin: ${error?.message ?? "no id"}`);
  return data;
}

export async function finishRun(
  db: Db,
  runId: string,
  input: { status: "succeeded" | "failed" | "skipped"; tokensIn?: number; tokensOut?: number; costUsd?: number; proposals?: number; dropped?: DroppedRow[]; error?: string | null },
): Promise<void> {
  const dropped: Json = (input.dropped ?? []).map((d) => ({ question: d.question, field: d.field, value: d.value, reason: d.reason, detail: d.detail ?? null }));
  const { error } = await db.rpc("ai_run_finish", {
    p_run_id: runId,
    p_status: input.status,
    p_tokens_in: input.tokensIn,
    p_tokens_out: input.tokensOut,
    p_cost_usd: input.costUsd,
    p_proposals_created: input.proposals ?? 0,
    p_dropped: dropped,
    p_error: input.error ?? undefined,
  });
  if (error) console.error("ai_run_finish failed", error.message);
}
