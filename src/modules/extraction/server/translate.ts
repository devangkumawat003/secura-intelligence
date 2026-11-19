import "server-only";
import { z } from "zod";
import { readSnapshot, type Db } from "./db";
import { livePrompt } from "./prompts";
import { aiProviderConfig, chatJson, modelFor } from "./provider";
import { beginRun, finishRun } from "./runs";
import { loadAiBudget, loadAiUsage } from "./worker";

/**
 * A whole saved page in English, once, cached in source_item_translation
 * (owner, 1 Nov 2026). The original text stays the proof; this is a reading
 * aid. Chunked so long pages fit one call each; a failed chunk fails the run.
 */
const CHUNK = 6000;
const out = z.object({ text: z.string() });
const SCHEMA: Record<string, unknown> = { type: "object", additionalProperties: false, required: ["text"], properties: { text: { type: "string" } } };

export type TranslateResult = { ok: true; chars: number; costUsd: number; cached: boolean } | { ok: false; message: string };

/** A failed call in words a person can act on (QA 11 Nov 2026: a refused connection showed as raw text). */
export function plainTranslateError(msg: string): string {
  if (/ECONNREFUSED|fetch failed|ENOTFOUND|EAI_AGAIN|socket hang up/i.test(msg))
    return process.env.NODE_ENV === "production"
      ? "The AI service could not be reached. Try again in a few minutes."
      : "The AI service could not be reached. Try again later, or ask an admin to check Settings › AI features.";
  if (/abort|timed? ?out/i.test(msg)) return "The AI service took too long to answer. Try again.";
  return `Could not translate: ${msg}`;
}

/** Shared checks before any translation call: provider, switch, monthly budget. */
export async function translateReady(db: Db): Promise<{ ok: true; config: NonNullable<ReturnType<typeof aiProviderConfig>["config"]> } | { ok: false; message: string }> {
  const provider = aiProviderConfig();
  if (!provider.config) return { ok: false, message: provider.reason };
  const [on, budget, usage] = await Promise.all([db.rpc("ai_enabled", { p_step: "translate" }), loadAiBudget(db), loadAiUsage(db)]);
  if (!on.data) return { ok: false, message: "Translation is switched off in Settings › AI." };
  if (usage.monthUsd >= budget.monthlyUsd) return { ok: false, message: `This month's AI budget is used up (${usage.monthUsd.toFixed(2)} of ${budget.monthlyUsd} USD).` };
  return { ok: true, config: provider.config };
}

/**
 * A short quote in English, for reading only (Signals drawer, account review).
 * Not stored and never proof: the original words stay the evidence. One ai_run row per call.
 */
export async function translateText(db: Db, text: string, sourceItemId: string | null): Promise<{ ok: true; text: string } | { ok: false; message: string }> {
  const ready = await translateReady(db);
  if (!ready.ok) return ready;
  const prompt = await livePrompt(db, "translate");
  const model = modelFor(ready.config, "reader", prompt.model);
  if (!model) return { ok: false, message: "AI is not set up for this step. An admin sets it in Settings \u203a AI features." };
  const runId = await beginRun(db, { step: "translate", promptVersionId: prompt.id, model, sourceItemId, trigger: "ui" });
  try {
    const r = await chatJson(ready.config, { model, system: prompt.body, user: text.slice(0, CHUNK), schemaName: "translation", schema: SCHEMA, maxTokens: 2000, timeoutMs: 60_000 }, (raw) => out.parse(raw));
    await finishRun(db, runId, { status: "succeeded", tokensIn: r.tokensIn, tokensOut: r.tokensOut, costUsd: r.costUsd });
    return { ok: true, text: r.json.text };
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    await finishRun(db, runId, { status: "failed", error: msg });
    return { ok: false, message: plainTranslateError(msg) };
  }
}

function chunks(text: string): string[] {
  const parts: string[] = [];
  let buf = "";
  for (const para of text.split(/\n{2,}/)) {
    if (buf.length + para.length + 2 > CHUNK && buf) {
      parts.push(buf);
      buf = "";
    }
    if (para.length > CHUNK) {
      for (let i = 0; i < para.length; i += CHUNK) parts.push(para.slice(i, i + CHUNK));
      continue;
    }
    buf = buf ? `${buf}\n\n${para}` : para;
  }
  if (buf) parts.push(buf);
  return parts;
}

export async function translatePage(db: Db, itemId: string, trigger: "ui" | "job"): Promise<TranslateResult> {
  const { data: have } = await db.from("source_item_translation").select("text").eq("source_item_id", itemId).maybeSingle();
  if (have?.text) return { ok: true, chars: have.text.length, costUsd: 0, cached: true };
  const ready = await translateReady(db);
  if (!ready.ok) return ready;
  const provider = { config: ready.config };
  const { data: item } = await db.from("source_item").select("snapshot_path, language").eq("id", itemId).maybeSingle();
  const text = await readSnapshot(db, item?.snapshot_path ?? null);
  if (!text) return { ok: false, message: "The page has no saved text." };
  const prompt = await livePrompt(db, "translate");
  const model = modelFor(provider.config, "reader", prompt.model);
  if (!model) return { ok: false, message: "AI is not set up for this step. An admin sets it in Settings \u203a AI features." };
  const runId = await beginRun(db, { step: "translate", promptVersionId: prompt.id, model, sourceItemId: itemId, trigger });
  let tokensIn = 0;
  let tokensOut = 0;
  let costUsd = 0;
  try {
    const parts: string[] = [];
    for (const c of chunks(text.slice(0, 60_000))) {
      const r = await chatJson(provider.config, { model, system: prompt.body, user: c, schemaName: "translation", schema: SCHEMA, maxTokens: 8000, timeoutMs: 180_000 }, (raw) => out.parse(raw));
      tokensIn += r.tokensIn;
      tokensOut += r.tokensOut;
      costUsd += r.costUsd;
      parts.push(r.json.text);
    }
    const english = parts.join("\n\n");
    const { error } = await db.rpc("save_page_translation", { p_source_item_id: itemId, p_text: english, p_model: model, p_ai_run_id: runId, p_cost_usd: costUsd });
    if (error) throw new Error(error.message);
    await finishRun(db, runId, { status: "succeeded", tokensIn, tokensOut, costUsd });
    return { ok: true, chars: english.length, costUsd, cached: false };
  } catch (err) {
    const msg = err instanceof Error ? err.message : String(err);
    await finishRun(db, runId, { status: "failed", tokensIn, tokensOut, costUsd, error: msg });
    return { ok: false, message: plainTranslateError(msg) };
  }
}
