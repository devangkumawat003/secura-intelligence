import "server-only";
import { ASK_PLAN_JSON_SCHEMA, askPlanSchema, type AskPlan } from "../../rules/research-step";
import type { Db } from "../db";
import { livePrompt } from "../prompts";
import { aiProviderConfig, chatJson, modelFor } from "../provider";
import { beginRun, finishRun } from "../runs";

/**
 * "Ask the researcher": one model call turns a plain request into a plan the
 * person sees and edits before anything runs (P10c). Regions stay as words;
 * the collectors module expands them to countries (geography rule).
 */
export async function parseAsk(db: Db, request: string): Promise<{ plan: AskPlan; costUsd: number } | { error: string }> {
  const provider = aiProviderConfig();
  if (!provider.config) return { error: provider.reason };
  const on = await db.rpc("ai_enabled", { p_step: "ask" });
  if (!on.data) return { error: "The Ask step is switched off in Settings › AI." };
  const prompt = await livePrompt(db, "ask");
  const model = modelFor(provider.config, "research", prompt.model);
  if (!model) return { error: "AI is not set up for this step. An admin sets it in Settings \u203a AI features." };
  const runId = await beginRun(db, { step: "ask", promptVersionId: prompt.id, model, trigger: "ui" });
  try {
    const res = await chatJson(provider.config, { model, system: prompt.body, user: request.trim().slice(0, 1000), schemaName: "ask_plan", schema: ASK_PLAN_JSON_SCHEMA, maxTokens: 400, timeoutMs: 60_000 }, (raw) => askPlanSchema.parse(raw));
    await finishRun(db, runId, { status: "succeeded", tokensIn: res.tokensIn, tokensOut: res.tokensOut, costUsd: res.costUsd });
    return { plan: res.json, costUsd: res.costUsd };
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    await finishRun(db, runId, { status: "failed", error: msg });
    return { error: `Could not understand the request: ${msg}` };
  }
}
