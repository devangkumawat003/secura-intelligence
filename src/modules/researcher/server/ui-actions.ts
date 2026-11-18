"use server";

import { z } from "zod";
import type { UIMessage } from "ai";
import { listResearchRuns } from "@/modules/collectors/server";
import { plainErrorText, plainRpcError } from "@/shared/db-errors";
import { createClient } from "@/shared/supabase/server";
import type { BackgroundRun } from "../rules/write-tools";
import { pageContext } from "../rules/page-context";
import { contextName } from "./context";
import { listThreads, loadThreadMessages, type ThreadRow } from "./threads";

/**
 * Small reads for the chat UI (not the model): the name of what the person is
 * looking at, and the progress of a run an approval started.
 */
export async function contextLabelAction(pathname: string): Promise<string> {
  return contextName(pageContext(pathname.slice(0, 500)));
}

export type RunProgress = { status: "waiting" | "running" | "succeeded" | "failed" | "skipped"; steps: number; pagesSaved: number; proposals: number; startedOn: string | null; error: string | null };

const runSchema = z.object({ kind: z.enum(["discovery", "research"]), accountId: z.uuid().nullable(), since: z.iso.datetime(), label: z.string().max(300) });

/** The newest run of that kind (and account) started since the approval; "waiting" until it appears. */
/** How long a background run may take to write its first row before the card says it did not start. */
const NEVER_STARTED_MS = 3 * 60_000;

export async function runProgressAction(raw: BackgroundRun): Promise<RunProgress> {
  const run = runSchema.parse(raw);
  const rows = await listResearchRuns({ limit: 20, ...(run.accountId ? { accountId: run.accountId } : {}) });
  const mine = rows.filter((r) => r.kind === run.kind && r.startedAt >= run.since);
  if (mine.length === 0) {
    // A run that has not started after a few minutes never will (the background task failed before its first row).
    if (Date.now() - Date.parse(run.since) > NEVER_STARTED_MS)
      return { status: "failed", steps: 0, pagesSaved: 0, proposals: 0, startedOn: null, error: "The run did not start. Ask again, or start it from the account page." };
    return { status: "waiting", steps: 0, pagesSaved: 0, proposals: 0, startedOn: null, error: null };
  }
  // A discovery over many countries is several runs (one per batch): add them up.
  const running = mine.some((r) => r.status === "running");
  const failed = mine.find((r) => r.status === "failed");
  return {
    status: running ? "running" : failed ? "failed" : (mine[0]?.status ?? "succeeded"),
    steps: mine.reduce((n, r) => n + r.steps.length, 0),
    pagesSaved: new Set(mine.flatMap((r) => r.steps.flatMap((s) => s.savedItemIds))).size,
    proposals: mine.reduce((n, r) => n + r.proposals, 0),
    startedOn: mine[mine.length - 1]?.startedOn ?? null,
    error: failed ? plainErrorText(failed.error, "The run failed.") : null,
  };
}

/** The panel's Recent menu: the person's last conversations. */
export async function recentThreadsAction(): Promise<ThreadRow[]> {
  return listThreads(8);
}

/** A conversation's messages, to continue it in the panel (own threads; approvers may read all, RLS). */
export async function threadMessagesAction(threadId: string): Promise<UIMessage[]> {
  return loadThreadMessages(threadId);
}

/**
 * "Auto-approve radar searches for this conversation" (owner decision 22, S-local-50): read and set the flag on the
 * thread. Only the person who started the conversation can set it; every change is audited (set_thread_auto_approve).
 * It never covers record changes, which always wait for a click.
 */
export async function autoApproveStateAction(threadId: string): Promise<boolean> {
  const id = z.uuid().parse(threadId);
  const supabase = await createClient();
  const { data } = await supabase.from("chat_thread").select("auto_approve_radar").eq("id", id).maybeSingle();
  return data?.auto_approve_radar === true;
}

export async function setAutoApproveAction(threadId: string, on: boolean): Promise<{ ok: boolean; message: string }> {
  const id = z.uuid().parse(threadId);
  const supabase = await createClient();
  const { error } = await supabase.rpc("set_thread_auto_approve", { p_thread_id: id, p_on: z.boolean().parse(on) });
  if (error) return { ok: false, message: error.code === "P0002" ? "Send a first message, then switch this on." : plainRpcError(error, "Could not change the setting") };
  return { ok: true, message: on ? "Radar searches run without asking in this conversation." : "Radar searches ask first again." };
}
