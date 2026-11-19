import "server-only";
import { randomUUID } from "node:crypto";
import { createOpenAICompatible } from "@ai-sdk/openai-compatible";
import { convertToModelMessages, InvalidToolInputError, isStepCount, NoSuchToolError, streamText, type UIMessage } from "ai";
import { z } from "zod";
import { aiProviderConfig, beginRun, finishRun, livePrompt, loadAiBudget, loadAiUsage, modelFor } from "@/modules/extraction/server";
import type { Json } from "@/shared/db/types";
import { plainCaught } from "@/shared/db-errors";
import { createClient } from "@/shared/supabase/server";
import { approvalFor } from "../rules/approval-policy";
import { pageContext } from "../rules/page-context";
import { skillsIndex } from "../rules/skill-file";
import { contextLine } from "./context";
import { saveThread } from "./threads";
import { researcherTools, type ToolTrace } from "./tools";

/**
 * POST /api/researcher (P10d): one turn of the Researcher. Session from the
 * cookie (401, never a redirect), the live `chat` prompt plus where the person
 * is, the fixed tool set, at most 12 steps, streamed to the browser as UI
 * message parts. Each turn is an ai_run (step `chat`) with one ai_run_step per
 * tool call; the conversation is saved when the stream ends, even if the
 * browser went away. Writes are only ever proposed (see ../rules/write-tools.ts).
 */
export const MAX_STEPS = 15;
const PER_TURN_USD = 0.5;
const TURNS_PER_MINUTE = 10;

const bodySchema = z.object({
  id: z.uuid(),
  messages: z.array(z.object({ id: z.string().min(1).max(200), role: z.enum(["user", "assistant", "system"]), parts: z.array(z.unknown()).max(400) }).passthrough()).min(1).max(300),
  route: z.string().max(500).optional(),
});

const recent = new Map<string, number[]>();
function rateLimited(userId: string): boolean {
  const now = Date.now();
  const list = (recent.get(userId) ?? []).filter((t) => now - t < 60_000);
  list.push(now);
  recent.set(userId, list);
  return list.length > TURNS_PER_MINUTE;
}

const json = (status: number, message: string) => Response.json({ error: message }, { status });

const firstUserText = (messages: UIMessage[]) =>
  messages
    .find((m) => m.role === "user")
    ?.parts.map((p) => (p.type === "text" ? p.text : ""))
    .join(" ")
    .trim()
    .slice(0, 200) || "Conversation";

export async function researcherChatResponse(req: Request): Promise<Response> {
  const supabase = await createClient();
  const { data: auth } = await supabase.auth.getClaims();
  const userId = auth?.claims?.sub;
  if (!userId) return json(401, "Sign in first.");
  if (rateLimited(userId)) return json(429, "Too many messages in a minute. Wait a moment.");

  let body: z.infer<typeof bodySchema>;
  try {
    body = bodySchema.parse(await req.json());
  } catch {
    return json(400, "The message could not be read.");
  }
  const messages = body.messages as unknown as UIMessage[];

  const provider = aiProviderConfig();
  if (!provider.config) return json(503, provider.reason);
  const [on, budget, usage] = await Promise.all([supabase.rpc("ai_enabled", { p_step: "chat" }), loadAiBudget(supabase), loadAiUsage(supabase)]);
  if (!on.data) return json(503, "The Researcher is switched off in Settings › AI.");
  if (usage.monthUsd >= budget.monthlyUsd) return json(402, `This month's AI budget is used up (${usage.monthUsd.toFixed(2)} of ${budget.monthlyUsd} USD).`);

  const prompt = await livePrompt(supabase, "chat");
  const modelId = modelFor(provider.config, "chat", prompt.model);
  if (!modelId) return json(503, "No model is set (AI_MODEL_AGENT).");

  const ctx = pageContext(body.route);
  const [where, runId, thread, skills] = await Promise.all([
    contextLine(ctx),
    beginRun(supabase, { step: "chat", promptVersionId: prompt.id, model: modelId, trigger: "ui", accountId: ctx.accountId, goal: firstUserText(messages), params: { threadId: body.id, route: ctx.route } }),
    supabase.from("chat_thread").select("auto_approve_radar").eq("id", body.id).maybeSingle(),
    supabase.from("agent_skill").select("name, description").eq("status", "live").order("name"),
  ]);
  const session = { autoApproveRadar: thread.data?.auto_approve_radar === true };

  let toolCost = 0;
  let stepNo = 0;
  const traces: ToolTrace[] = [];
  const tools = researcherTools({
    db: supabase,
    perTurnUsd: PER_TURN_USD,
    spent: () => toolCost,
    onTrace: async (t) => {
      traces.push(t);
      toolCost += t.costUsd;
      stepNo += 1;
      const { error } = await supabase.rpc("ai_run_add_step", {
        p_run_id: runId,
        p_step_no: stepNo,
        p_tool: t.tool,
        p_input: t.input,
        p_result_count: t.resultCount ?? (t.ok ? 1 : 0),
        p_saved_item_ids: t.savedItemIds,
        p_why_next: t.ok ? undefined : "failed",
        p_cost_usd: t.costUsd,
      });
      if (error) console.error("ai_run_add_step (chat) failed", error.message);
    },
  });

  const model = createOpenAICompatible({ name: "secura", baseURL: provider.config.baseUrl, apiKey: provider.config.apiKey ?? "local", includeUsage: true }).chatModel(modelId);
  const price = provider.config;
  let modelCost = 0;

  const result = streamText({
    model,
    instructions: `${prompt.body}\n\n## Skills\n\n${skillsIndex(skills.data ?? [])}\n\n## Now\n\nToday is ${new Date().toISOString().slice(0, 10)}. ${where}${session.autoApproveRadar ? " The person auto-approved radar searches for this conversation." : ""}`,
    messages: await convertToModelMessages(messages, { tools, ignoreIncompleteToolCalls: true }),
    tools,
    stopWhen: isStepCount(MAX_STEPS),
    toolApproval: ({ toolCall }) => approvalFor(toolCall.toolName, session),
    onEnd: async (event) => {
      const tokensIn = event.totalUsage.inputTokens ?? 0;
      const tokensOut = event.totalUsage.outputTokens ?? 0;
      modelCost = (tokensIn * price.priceInPerM + tokensOut * price.priceOutPerM) / 1_000_000;
      await finishRun(supabase, runId, { status: "succeeded", tokensIn, tokensOut, costUsd: modelCost + toolCost });
    },
    onError: async ({ error }) => {
      await finishRun(supabase, runId, { status: "failed", costUsd: toolCost, error: error instanceof Error ? error.message : String(error) });
    },
  });
  // Run to the end even if the browser goes away, so the run and the conversation are saved.
  void result.consumeStream();

  return result.toUIMessageStreamResponse({
    originalMessages: messages,
    // Without it a new assistant message has no id, and the conversation cannot be saved.
    generateMessageId: randomUUID,
    // The client merges the two: when the answer started (its time) and what it cost.
    messageMetadata: ({ part }) =>
      part.type === "start" ? { createdAt: Date.now() } : part.type === "finish" ? { costUsd: Number((modelCost + toolCost).toFixed(4)), runId } : undefined,
    onEnd: async ({ messages: all }) => {
      const err = await saveThread(supabase, {
        threadId: body.id,
        title: firstUserText(all),
        context: { route: ctx.route, accountId: ctx.accountId, itemId: ctx.itemId } as Json,
        messages: all,
        costUsd: modelCost + toolCost,
        toolCalls: traces.length,
      });
      if (err) console.error("chat_save failed", err);
    },
    // Plain words only: never a database message, code or timeout text (remediation plan Phase 2).
    // A step the model sent with input a tool does not take (19 Nov 2026: `"k": "10"`) is shown on its step only; the
    // model gets the validation message and tries again in the same turn.
    onError: (error) =>
      InvalidToolInputError.isInstance(error) || NoSuchToolError.isInstance(error)
        ? "This step was sent with input the tool does not take; the Researcher tries again."
        : `The Researcher hit an error. ${plainCaught(error, "Try again.").slice(0, 200)}`,
  });
}
