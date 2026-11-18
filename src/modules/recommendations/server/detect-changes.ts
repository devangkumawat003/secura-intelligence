import "server-only";
import { z } from "zod";
import { createAdminClient } from "@/shared/supabase/admin";
import { DEFAULT_PRIORITY_PARAMS, priorityFor, RECENCY_KINDS, type PriorityParams } from "../rules/priority";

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
 * Priority here uses the profile for the 9.12 criteria (DJI dock proven, any
 * contact, tier); the Leads page standing is a per-person read.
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
  const { data } = await db.from("rule_version").select("params").eq("rule", "priority").eq("program", "dfr").is("valid_to", null).order("version", { ascending: false }).limit(1).maybeSingle();
  const p = z.object({ highSignalDays: z.number().int().positive(), mediumSignalDays: z.number().int().positive() }).safeParse(data?.params);
  return p.success ? p.data : DEFAULT_PRIORITY_PARAMS;
}

/** { account id: "high" | "medium" } (Low left out). */
export async function computeAccountPriorities(db: Admin, now = new Date()): Promise<Record<string, "high" | "medium">> {
  const params = await priorityParams(db);
  const since = new Date(now.getTime() - params.mediumSignalDays * 86_400_000).toISOString();
  const latest = new Map<string, string>();
  for (let from = 0; from < 50_000; from += 1000) {
    const { data, error } = await db
      .from("v_account_timeline")
      .select("account_id, occurred_at")
      .in("kind", [...RECENCY_KINDS])
      .gte("occurred_at", since)
      .order("occurred_at", { ascending: false })
      .range(from, from + 999);
    if (error) throw new Error(`timeline: ${error.message}`);
    for (const r of data ?? []) if (r.account_id && r.occurred_at && !latest.has(r.account_id)) latest.set(r.account_id, r.occurred_at);
    if ((data ?? []).length < 1000) break;
  }
  const out: Record<string, "high" | "medium"> = {};
  for (let from = 0; from < 50_000; from += 1000) {
    const { data, error } = await db.from("v_dfr_account_profile").select("account_id, tier, dji_dock_proven, candidate_count").order("account_id").range(from, from + 999);
    if (error) throw new Error(`profiles: ${error.message}`);
    for (const p of data ?? []) {
      if (!p.account_id) continue;
      const missing = [
        ...(p.dji_dock_proven ? [] : (["confirmed_dji_dock"] as const)),
        ...((p.candidate_count ?? 0) > 0 ? [] : (["approachable_champion"] as const)),
        ...(p.tier === 1 || p.tier === 2 ? [] : (["scuba_tier"] as const)),
      ];
      const level = priorityFor({ tier: p.tier, missing, latestSignalAt: latest.get(p.account_id) ?? null }, params, now);
      if (level !== "low") out[p.account_id] = level;
    }
    if ((data ?? []).length < 1000) break;
  }
  return out;
}

export async function runDetectChangesJob(now = new Date()): Promise<DetectChangesResult> {
  const db = createAdminClient();
  const begin = await db.rpc("job_begin", { p_job: DETECT_CHANGES_JOB });
  const claim = begin.data?.[0];
  if (begin.error || !claim) throw new Error(`Could not start ${DETECT_CHANGES_JOB}: ${begin.error?.message ?? "no claim"}`);
  if (claim.outcome === "already_running") return { outcome: "already_running", message: "The change check is already running.", changes: 0, notifications: 0 };
  if (claim.outcome === "disabled" || !claim.run_id) return { outcome: "disabled", message: "The change check is switched off.", changes: 0, notifications: 0 };
  const runId = claim.run_id;
  try {
    const { data: last } = await db
      .from("job_run")
      .select("started_at")
      .eq("job", DETECT_CHANGES_JOB)
      .eq("status", "succeeded")
      .order("started_at", { ascending: false })
      .limit(1)
      .maybeSingle();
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
    await db.rpc("job_finish", { p_run_id: runId, p_status: "succeeded", p_rows_in: Object.keys(priorities).length, p_rows_out: changes + notifications });
    return { outcome: "succeeded", message: `${changes} changes, ${notifications} notifications.`, changes, notifications };
  } catch (err) {
    const message = err instanceof Error ? err.message : String(err);
    await db.rpc("job_finish", { p_run_id: runId, p_status: "failed", p_error: message });
    return { outcome: "failed", message, changes: 0, notifications: 0 };
  }
}
