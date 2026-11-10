"use server";

import { z } from "zod";
import type { UIMessage } from "ai";
import { listResearchRuns } from "@/modules/collectors/server";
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
export async function runProgressAction(raw: BackgroundRun): Promise<RunProgress> {
  const run = runSchema.parse(raw);
  const rows = await listResearchRuns({ limit: 20, ...(run.accountId ? { accountId: run.accountId } : {}) });
  const mine = rows.filter((r) => r.kind === run.kind && r.startedAt >= run.since);
  if (mine.length === 0) return { status: "waiting", steps: 0, pagesSaved: 0, proposals: 0, startedOn: null, error: null };
  // A discovery over many countries is several runs (one per batch): add them up.
  const running = mine.some((r) => r.status === "running");
  const failed = mine.find((r) => r.status === "failed");
  return {
    status: running ? "running" : failed ? "failed" : (mine[0]?.status ?? "succeeded"),
    steps: mine.reduce((n, r) => n + r.steps.length, 0),
    pagesSaved: new Set(mine.flatMap((r) => r.steps.flatMap((s) => s.savedItemIds))).size,
    proposals: mine.reduce((n, r) => n + r.proposals, 0),
    startedOn: mine[mine.length - 1]?.startedOn ?? null,
    error: failed?.error ?? null,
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
