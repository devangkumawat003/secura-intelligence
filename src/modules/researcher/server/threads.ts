import "server-only";
import type { UIMessage } from "ai";
import { z } from "zod";
import type { Json } from "@/shared/db/types";
import { requireUser } from "@/shared/auth/session";
import { createClient } from "@/shared/supabase/server";

/** Conversations (S-local-17): the person's own threads, newest first; a thread's messages in order. */
export type ThreadRow = { id: string; title: string; lastMessageOn: string; /** ISO, for the viewer's own time zone. */ lastMessageAt: string; turns: number; toolCalls: number; costUsd: number; context: { route?: string } };

const threadRow = z.object({ id: z.uuid(), title: z.string(), last_message_at: z.string(), turns: z.number(), tool_calls: z.number(), cost_usd: z.coerce.number(), context: z.record(z.string(), z.unknown()).catch({}) });
const formatWhen = (iso: string) => new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", hour: "2-digit", minute: "2-digit", timeZone: "UTC" }).format(new Date(iso));

export async function listThreads(limit = 30): Promise<ThreadRow[]> {
  const user = await requireUser();
  const supabase = await createClient();
  const { data, error } = await supabase.from("chat_thread").select("id, title, last_message_at, turns, tool_calls, cost_usd, context").eq("created_by", user.id).order("last_message_at", { ascending: false }).limit(limit);
  if (error) throw new Error(`Could not load the conversations: ${error.message}`);
  return z.array(threadRow).parse(data ?? []).map((r) => ({ id: r.id, title: r.title, lastMessageOn: formatWhen(r.last_message_at), lastMessageAt: r.last_message_at, turns: r.turns, toolCalls: r.tool_calls, costUsd: r.cost_usd, context: { route: typeof r.context.route === "string" ? r.context.route : undefined } }));
}

const messageRow = z.object({ id: z.string(), role: z.enum(["user", "assistant", "system"]), parts: z.array(z.unknown()), metadata: z.unknown().nullable() });

export async function loadThreadMessages(threadId: string): Promise<UIMessage[]> {
  await requireUser();
  if (!z.uuid().safeParse(threadId).success) return [];
  const supabase = await createClient();
  const { data, error } = await supabase.from("chat_message").select("id, role, parts, metadata").eq("thread_id", threadId).order("position").limit(1000);
  if (error) throw new Error(`Could not load the conversation: ${error.message}`);
  return z.array(messageRow).parse(data ?? []).map((m) => ({ id: m.id, role: m.role, parts: m.parts as UIMessage["parts"], ...(m.metadata ? { metadata: m.metadata } : {}) }));
}

/** Saves the whole conversation as the SDK returned it (only the owner may write; chat_save checks). */
export async function saveThread(
  supabase: Awaited<ReturnType<typeof createClient>>,
  input: { threadId: string; title: string; context: Json; messages: UIMessage[]; costUsd: number; toolCalls: number },
): Promise<string | null> {
  const { error } = await supabase.rpc("chat_save", {
    p_thread_id: input.threadId,
    p_title: input.title,
    p_context: input.context,
    p_messages: input.messages.map((m) => ({ id: m.id, role: m.role, parts: m.parts, metadata: m.metadata ?? null })) as unknown as Json,
    p_cost_usd: input.costUsd,
    p_tool_calls: input.toolCalls,
  });
  return error ? error.message : null;
}
