import "server-only";
import { z } from "zod";
import { jobsStopping, withJob } from "@/shared/jobs";
import { createAdminClient } from "@/shared/supabase/admin";
import { loadRuleParams } from "@/shared/rule-params";
import type { Db } from "./db";
import { aiProviderConfig, AiOffError } from "./provider";
import { readPage, type ReadPageResult } from "./reader";
import { beginRun, finishRun } from "./runs";
import { verifyPage } from "./verifier";
import { aiBudgetSchema, type AiBudget } from "../rules/ai-budget";
import { preReadDecision, preReadParamsSchema, titleKey, type PreReadPage, type PreReadParams, type ReadTitle } from "../rules/pre-read";

/**
 * The extraction worker (P10a): reads the oldest unread saved pages with the
 * page reader, then the second reviewer. Job rules: kill switches (ai_switch:
 * all / step / source), one run at a time (job_begin on `ai_extract`), a
 * job_run row and per-run and monthly budgets (rule_version ai_budget). The
 * pause above an open-proposal limit was removed (owner decision 19, 11 Nov
 * 2026): the reader keeps reading however many suggestions wait. No
 * transaction is held during a model call. A model failure never blocks a
 * manual action: the page simply stays unread (FR-AIC-11).
 */
export const AI_EXTRACT_JOB = "ai_extract";

export { aiBudgetSchema, type AiBudget } from "../rules/ai-budget";

/** The live `ai_budget` row over the defaults; a bad row throws (remediation plan Phase 6; it fell back in silence). */
export async function loadAiBudget(db: Db): Promise<AiBudget> {
  return (await loadRuleParams(db, "ai_budget", aiBudgetSchema, { defaults: aiBudgetSchema.parse({}) })).params;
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
  const config = provider.config;
  const db = createAdminClient();

  // Remediation plan Phase 6: through withJob, so the run beats its heartbeat and is closed when the worker stops
  // (S-local-83); before, a restart left an 'ai_extract' run 'running' that blocked reading for 60 minutes.
  const r = await withJob(db, AI_EXTRACT_JOB, () => readQueue(db, config, opts), {
    summary: (v) => ({ rowsIn: v.rowsIn, rowsOut: v.rowsOut, note: v.note, failed: v.result.outcome === "failed" }),
  });
  if (r.outcome === "disabled") return { outcome: "disabled", message: "The AI reading job is switched off." };
  if (r.outcome === "already_running") return { outcome: "already_running", message: "An AI reading run is already going." };
  if (r.outcome === "succeeded") return r.value.result;
  if ("value" in r && r.value) return r.value.result;
  const message = r.runId ? `The AI reading job failed: ${r.message}` : r.message.replace(`Could not start ${AI_EXTRACT_JOB}: `, "Could not start: ");
  return { outcome: "failed", message, pages: 0, proposals: 0, verified: 0, costUsd: 0, failures: [r.message] };
}

type QueueRead = { result: ExtractJobResult; rowsIn: number; rowsOut: number; note?: string };

/** One reading job's work (inside withJob): switches, budget, queue, pre-read check, then reader + second reader per page. */
async function readQueue(db: Db, config: NonNullable<ReturnType<typeof aiProviderConfig>["config"]>, opts: { trigger: "job" | "ui"; limit?: number }): Promise<QueueRead> {
  const [budget, usage, allOn] = await Promise.all([loadAiBudget(db), loadAiUsage(db), db.rpc("ai_enabled", { p_step: "reader" })]);
  if (allOn.error) throw new Error(`ai_enabled: ${allOn.error.message}`);
  if (!allOn.data) return { result: { outcome: "paused", message: "The page reader is switched off in Settings › AI." }, rowsIn: 0, rowsOut: 0, note: "paused: the page reader is switched off" };
  if (usage.monthUsd >= budget.monthlyUsd) {
    return {
      result: { outcome: "paused", message: `This month's AI budget is used up (${usage.monthUsd.toFixed(2)} of ${budget.monthlyUsd} USD).` },
      rowsIn: 0,
      rowsOut: 0,
      note: `stopped: budget (this month ${usage.monthUsd.toFixed(2)} USD of ${budget.monthlyUsd})`,
    };
  }

  // Owner decision 25 (S-local-54): half the job reads the newest pages, so new radar finds do not wait behind the
  // backlog; the other half reads the oldest, so the backlog still clears.
  const take = Math.min(opts.limit ?? budget.pagesPerJob, budget.pagesPerJob);
  const newestN = Math.ceil(take / 2);
  const [newest, oldest] = await Promise.all([
    db.from("v_ai_reader_queue").select("source_item_id, title, fetched_at").order("fetched_at", { ascending: false }).limit(newestN),
    db.from("v_ai_reader_queue").select("source_item_id, title, fetched_at").order("fetched_at", { ascending: true }).limit(take - newestN),
  ]);
  const error = newest.error ?? oldest.error;
  if (error) throw new Error(`queue: ${error.message}`);
  const seenIds = new Set<string>();
  const queued = [...(newest.data ?? []), ...(oldest.data ?? [])].filter((r): r is typeof r & { source_item_id: string } => {
    if (!r.source_item_id || seenIds.has(r.source_item_id)) return false;
    seenIds.add(r.source_item_id);
    return true;
  });
  // Pre-read check (owner, 18 Nov 2026; rule_version 'pre_read', S-local-52): no AI read for noise, a headline
  // already read, or delivery-only stories. Off until the rule row exists; a skip is an ai_run 'skipped'.
  const preRead = await loadPreReadParams(db);
  const skipped = preRead ? await preReadSkips(db, queued, preRead, opts.trigger) : new Map<string, string>();
  const pages = queued.map((r) => r.source_item_id).filter((id) => !skipped.has(id));

  let proposals = 0;
  let verified = 0;
  let costUsd = 0;
  const failures: string[] = [];
  for (const itemId of pages) {
    // The worker is stopping (SIGTERM): leave the rest of the queue for the next run; the run is closed already.
    if (jobsStopping.aborted) break;
    // ---- Media step (S-local-53, owner 18 Nov 2026): the page's images and videos are read first, so the reader can
    // cite them. Off (returns at once, costs nothing) until the `vision` switch row exists and is on; never throws.
    // Loaded on demand: media-step.ts imports @/modules/evidence/server, which would otherwise close an import cycle.
    costUsd += (await (await import("./media-step")).readPageMedia(db, itemId, { config, trigger: opts.trigger })).costUsd;
    // ---- end of the media step
    let read: ReadPageResult;
    try {
      read = await readPage(db, itemId, { config, trigger: opts.trigger });
    } catch (err) {
      if (err instanceof AiOffError) break;
      failures.push(`${itemId}: ${err instanceof Error ? err.message : String(err)}`);
      continue;
    }
    costUsd += read.costUsd;
    proposals += read.proposals;
    if (read.status === "failed") failures.push(`${itemId}: ${read.message}`);
    if (read.costUsd > budget.perRunUsd) failures.push(`${itemId}: the reading cost ${read.costUsd.toFixed(3)} USD, over the per-run budget of ${budget.perRunUsd}`);
    if (read.status === "succeeded" && read.proposals > 0) {
      try {
        const v = await verifyPage(db, itemId, { config, trigger: opts.trigger });
        costUsd += v.costUsd;
        proposals += v.missedProposed;
        if (v.status === "succeeded") verified++;
        else if (v.status === "failed") failures.push(`${itemId} (verification): ${v.message}`);
      } catch (err) {
        if (!(err instanceof AiOffError)) failures.push(`${itemId} (verification): ${err instanceof Error ? err.message : String(err)}`);
      }
    }
  }
  const status = failures.length > 0 && failures.length === pages.length && pages.length > 0 ? "failed" : "succeeded";
  const skipNote = skipped.size ? `${skipped.size} skipped before reading (${skipSummary(skipped)})` : null;
  return {
    result: {
      outcome: status,
      message: `Read ${pages.length} page${pages.length === 1 ? "" : "s"}: ${proposals} proposal${proposals === 1 ? "" : "s"}, ${verified} checked by verification, ${costUsd.toFixed(3)} USD.${skipNote ? ` ${skipNote[0]?.toUpperCase()}${skipNote.slice(1)}.` : ""}`,
      pages: pages.length,
      proposals,
      verified,
      costUsd,
      failures,
    },
    rowsIn: pages.length,
    rowsOut: proposals,
    note: [failures.length ? failures.slice(0, 5).join(" | ") : null, skipNote].filter(Boolean).join(" · ") || undefined,
  };
}

// ---- Pre-read check (rules/pre-read.ts) --------------------------------------------------------------------------

/** No live row = no check (S-local-52). A bad row throws (remediation plan Phase 6): it used to switch the check off in silence. */
export async function loadPreReadParams(db: Db): Promise<PreReadParams | null> {
  return (await loadRuleParams(db, "pre_read", preReadParamsSchema, { defaults: preReadParamsSchema.parse({}), missing: "null" }))?.params ?? null;
}

const SKIP_WORDS: Record<"noise" | "same_title" | "delivery", string> = { noise: "noise", same_title: "copy already read", delivery: "drone delivery only" };

function skipSummary(skipped: Map<string, string>): string {
  const n = new Map<string, number>();
  for (const r of skipped.values()) n.set(r, (n.get(r) ?? 0) + 1);
  return [...n].map(([r, c]) => `${c} ${r}`).join(", ");
}

const escLike = (s: string) => s.replace(/[\\%_]/g, (c) => `\\${c}`);

/** Decides each queued page and records a skipped reader run for every page not read. Returns id → reason words. */
async function preReadSkips(db: Db, queued: { source_item_id: string; title: string | null; fetched_at: string | null }[], params: PreReadParams, trigger: "job" | "ui"): Promise<Map<string, string>> {
  const out = new Map<string, string>();
  if (!queued.length) return out;
  const ids = queued.map((q) => q.source_item_id);
  const [{ data: triage }, { data: items }] = await Promise.all([
    db.from("page_triage").select("source_item_id, word_sort").in("source_item_id", ids),
    db.from("source_item").select("id, content_hash, origin_item_id").in("id", ids),
  ]);
  const sort = new Map((triage ?? []).map((t) => [t.source_item_id, t.word_sort as PreReadPage["wordSort"]]));
  const text = new Map((items ?? []).map((i) => [i.id, { contentHash: i.content_hash, originId: i.origin_item_id ?? i.id }]));
  for (const q of queued) {
    const page: PreReadPage = { id: q.source_item_id, title: q.title, wordSort: sort.get(q.source_item_id) ?? null, fetchedAt: q.fetched_at ?? new Date().toISOString(), ...text.get(q.source_item_id) };
    const readTitles = await sameTitleReads(db, page, params);
    const d = preReadDecision(page, readTitles, params);
    if (d.read) continue;
    try {
      const runId = await beginRun(db, { step: "reader", promptVersionId: null, model: "code", sourceItemId: page.id, trigger, goal: "pre-read check", params: { reason: d.reason, sameAs: d.sameAs ?? null } });
      await finishRun(db, runId, { status: "skipped", error: d.sameAs ? `${d.detail} (${d.sameAs})` : d.detail });
      out.set(page.id, SKIP_WORDS[d.reason]);
    } catch {
      // Recording the skip failed: read the page as before rather than lose it.
    }
  }
  return out;
}

/** Earlier pages with the same headline start, saved inside the window, that the reader already read. */
async function sameTitleReads(db: Db, page: PreReadPage, params: PreReadParams): Promise<ReadTitle[]> {
  const key = titleKey(page.title);
  if (params.sameTitleDays <= 0 || key.length < params.minTitleChars || !page.title) return [];
  const at = new Date(page.fetchedAt).getTime();
  const day = 86_400_000;
  const { data: twins } = await db
    .from("source_item")
    .select("id, title, fetched_at, content_hash, origin_item_id")
    .ilike("title", `${escLike(page.title.slice(0, 40))}%`)
    .neq("id", page.id)
    .gte("fetched_at", new Date(at - params.sameTitleDays * day).toISOString())
    .lte("fetched_at", new Date(at + params.sameTitleDays * day).toISOString())
    .limit(20);
  const same = (twins ?? []).filter((t) => titleKey(t.title) === key);
  if (!same.length) return [];
  const { data: runs } = await db.from("ai_run").select("source_item_id").eq("step", "reader").eq("status", "succeeded").in("source_item_id", same.map((t) => t.id));
  const read = new Set((runs ?? []).map((r) => r.source_item_id));
  return same.filter((t) => read.has(t.id)).map((t) => ({ id: t.id, key, at: t.fetched_at ?? page.fetchedAt, contentHash: t.content_hash, originId: t.origin_item_id ?? t.id }));
}
