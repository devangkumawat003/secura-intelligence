import "server-only";
import { RELEVANCE_JSON_SCHEMA, relevanceOutputSchema } from "../rules/relevance-output";
import type { Db } from "./db";
import { livePrompt } from "./prompts";
import { aiProviderConfig, chatJson, modelFor } from "./provider";
import { beginRun, finishRun } from "./runs";
import { loadAiBudget, loadAiUsage } from "./worker";

/**
 * The relevance judge (P9b, design › Precise rules 3): one page, one score
 * 0–3 with a reason, stored by the caller as a hint. Never extracts facts,
 * never throws into a feed run: off, over budget or a model failure returns
 * null and the page still lands.
 */
export type RelevanceVerdict = { score: 0 | 1 | 2 | 3; reason: string; agency: string | null; promptVersion: string; costUsd: number };

const MAX_CHARS = 12_000;

export async function judgeRelevance(db: Db, input: { itemId: string; title: string | null; text: string; hint: string | null; trigger: "job" | "ui" }): Promise<RelevanceVerdict | null> {
  const provider = aiProviderConfig();
  if (!provider.config) return null;
  const [on, budget, usage] = await Promise.all([db.rpc("ai_enabled", { p_step: "relevance" }), loadAiBudget(db), loadAiUsage(db)]);
  if (!on.data) return null;
  if (usage.monthUsd >= budget.monthlyUsd) return null;
  let runId: string | null = null;
  try {
    const prompt = await livePrompt(db, "relevance");
    const model = modelFor(provider.config, "relevance", prompt.model);
    if (!model) return null;
    runId = await beginRun(db, { step: "relevance", promptVersionId: prompt.id, model, sourceItemId: input.itemId, trigger: input.trigger });
    const user = [
      input.hint ? `Hint: this page was found while searching for "${input.hint}".` : null,
      input.title ? `Title: ${input.title}` : null,
      "",
      input.text.slice(0, MAX_CHARS),
    ]
      .filter((l) => l !== null)
      .join("\n");
    const res = await chatJson(provider.config, { model, system: prompt.body, user, schemaName: "relevance", schema: RELEVANCE_JSON_SCHEMA, maxTokens: 300, timeoutMs: 60_000 }, (raw) => relevanceOutputSchema.parse(raw));
    await finishRun(db, runId, { status: "succeeded", tokensIn: res.tokensIn, tokensOut: res.tokensOut, costUsd: res.costUsd });
    return { score: res.json.score as 0 | 1 | 2 | 3, reason: res.json.reason, agency: res.json.agency, promptVersion: `relevance-v${prompt.version}`, costUsd: res.costUsd };
  } catch (err) {
    if (runId) await finishRun(db, runId, { status: "failed", error: err instanceof Error ? err.message : String(err) });
    console.error("relevance judge failed", err);
    return null;
  }
}
