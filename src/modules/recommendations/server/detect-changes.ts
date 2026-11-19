import "server-only";
import { createAdminClient } from "@/shared/supabase/admin";
import { loadRuleParams } from "@/shared/rule-params";
import { beginJob } from "@/shared/jobs";
import { DEFAULT_PRIORITY_PARAMS, priorityParamsSchema, type PriorityParams } from "../rules/priority";
import { accountPriorities } from "./priority-inputs";

/**
 * The nightly `detect_changes` job (S-local-35/36). Job rules: kill switch
 * (`job_switch`), one run at a time (`job_begin`: advisory lock + running row),
 * `job_run` row, 3 tries with back-off per step, no transaction held open
 * while the priority is computed here.
 *  1. Account priority (rule `priority`, `priorityFor`) per Tier/profile account.
 *  2. `detect_account_changes(run, priorities)`: diffs tier, stage, DJI dock
 *     evidence and priority against the last snapshot → `account_change`.
 *  3. `write_notifications(since last success)`: watched accounts' changes,
 *     new Verified DJI docks, opened dock tenders, the daily review backlog.
 * Priority uses `accountPriorities` (S-local-77): the 9.12 parts from `v_lead_standing` and the newest buying
 * signal by when it happened, exactly as the Priority accounts list.
 */
export const DETECT_CHANGES_JOB = "detect_changes";

export type DetectChangesResult = { outcome: "succeeded" | "failed" | "disabled" | "already_running"; message: string; changes: number; notifications: number };

type Admin = ReturnType<typeof createAdminClient>;

async function withRetry<T>(fn: () => Promise<T>, tries = 3, baseMs = 500): Promise<T> {
  let last: unknown;
  for (let i = 0; i < tries; i++) {
    try {
      return await fn();
    } catch (err) {
      last = err;
      if (i < tries - 1) await new Promise((r) => setTimeout(r, baseMs * 2 ** i));
    }
  }
  throw last instanceof Error ? last : new Error(String(last));
}

async function priorityParams(db: Admin): Promise<PriorityParams> {
  // The same loader as the Priority accounts screen (one definition; a bad row throws).
  return (await loadRuleParams(db, "priority", priorityParamsSchema, { defaults: DEFAULT_PRIORITY_PARAMS })).params;
}

/** { account id: "high" | "medium" } (Low left out). Same inputs as the Priority accounts list (`accountPriorities`). */
export async function computeAccountPriorities(db: Admin, now = new Date()): Promise<Record<string, "high" | "medium">> {
  const params = await priorityParams(db);
  const out: Record<string, "high" | "medium"> = {};
  for (const p of (await accountPriorities(db, params, now)).values()) if (p.level !== "low") out[p.accountId] = p.level;
  return out;
}

export async function runDetectChangesJob(now = new Date()): Promise<DetectChangesResult> {
  const db = createAdminClient();
  // Remediation plan Phase 6: beginJob (heartbeat, closed when the worker stops, S-local-83).
  const claim = await beginJob(db, DETECT_CHANGES_JOB);
  if (claim.outcome === "failed") throw new Error(claim.message);
  if (claim.outcome === "already_running") return { outcome: "already_running", message: "The change check is already running.", changes: 0, notifications: 0 };
  if (claim.outcome !== "started") return { outcome: "disabled", message: "The change check is switched off.", changes: 0, notifications: 0 };
  const runId = claim.runId;
  try {
    const { data: last, error: lastError } = await db
      .from("job_run")
      .select("started_at")
      .eq("job", DETECT_CHANGES_JOB)
      .eq("status", "succeeded")
      .order("started_at", { ascending: false })
      .limit(1)
      .maybeSingle();
    if (lastError) throw new Error(`last run: ${lastError.message}`);
    const since = last?.started_at ?? new Date(now.getTime() - 86_400_000).toISOString();

    // S-local-48: v_account_timeline and v_signal are precomputed; rebuild them before reading,
    // and again after detect_account_changes (its stage moves become signals) before the notifications.
    const refresh = () =>
      withRetry(async () => {
        const r = await db.rpc("refresh_read_model", { p_force: true });
        if (r.error) throw new Error(`refresh_read_model: ${r.error.message}`);
      });
    await refresh();
    const priorities = await withRetry(() => computeAccountPriorities(db, now));
    const changes = await withRetry(async () => {
      const r = await db.rpc("detect_account_changes", { p_run_id: runId, p_priority: priorities });
      if (r.error) throw new Error(`detect_account_changes: ${r.error.message}`);
      return r.data ?? 0;
    });
    await refresh();
    const notifications = await withRetry(async () => {
      const r = await db.rpc("write_notifications", { p_since: since });
      if (r.error) throw new Error(`write_notifications: ${r.error.message}`);
      return r.data ?? 0;
    });
    await claim.finish("succeeded", { rowsIn: Object.keys(priorities).length, rowsOut: changes + notifications });
    return { outcome: "succeeded", message: `${changes} changes, ${notifications} notifications.`, changes, notifications };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    await claim.finish("failed", { note: message });
    return { outcome: "failed", message, changes: 0, notifications: 0 };
  }
}
