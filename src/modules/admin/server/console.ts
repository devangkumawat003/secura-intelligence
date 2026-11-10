import "server-only";
import { z } from "zod";
import { requireUser } from "@/shared/auth/session";
import { pageRange } from "@/shared/paging";
import { createClient } from "@/shared/supabase/server";
import { listAppUsers } from "./users";

/**
 * Settings › Audit log, Jobs and Rule versions (P12; admin console). The
 * module owns `audit_log`, `job_run`, `job_switch` and `rule_version` (G.3).
 * Reads use the person's client, so RLS decides (audit detail needs
 * `audit.read`: approvers and admins).
 */
const fmt = (iso: string | null) => (iso ? new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", hour: "2-digit", minute: "2-digit", timeZone: "UTC" }).format(new Date(iso)) + " UTC" : null);

// ---------------------------------------------------------------------------
// Audit log
// ---------------------------------------------------------------------------
export const AUDIT_PAGE_SIZE = 50;
export const AUDIT_SOURCES = ["ui", "job", "ai_agent", "webhook"] as const;

export type AuditRow = { id: string; at: string; actor: string; source: string; table: string; entityId: string; href: string | null; field: string | null; change: string; reason: string | null };
export type AuditPage = { rows: AuditRow[]; total: number; page: number; pageSize: number; table: string | null; source: string | null; tables: string[]; canRead: boolean };

const auditFilter = z.object({
  page: z.coerce.number().int().min(1).catch(1),
  table: z.string().regex(/^[a-z_]{2,40}$/).optional().catch(undefined),
  source: z.enum(AUDIT_SOURCES).optional().catch(undefined),
});

/** Where a record of this table opens in the app (null when it has no page). */
export function recordHref(table: string, id: string): string | null {
  switch (table) {
    case "account":
      return `/accounts/${id}`;
    case "claim":
      return `/claims/${id}`;
    case "person":
      return `/people/${id}`;
    case "source_item":
      return `/pages/${id}`;
    case "brief":
      return `/briefs/${id}`;
    case "event_series":
      return `/events/${id}`;
    default:
      return null;
  }
}

const short = (v: unknown) => {
  if (v === null || v === undefined) return "—";
  const s = typeof v === "string" ? v : JSON.stringify(v);
  return s.length > 120 ? `${s.slice(0, 117)}…` : s;
};

const AUDIT_TABLES = ["account", "account_dfr_profile", "ai_alert", "ai_switch", "bid", "brief", "champion", "claim", "event_edition", "event_presence", "event_series", "feed", "job_switch", "lead", "person", "prompt_version", "research_answer", "rule_version", "source_item", "suppression", "warm_path"];

export async function getAuditPage(input: { page?: string; table?: string; source?: string }): Promise<AuditPage> {
  const user = await requireUser();
  const f = auditFilter.parse(input);
  const canRead = user.tokenRole === "approver" || user.tokenRole === "admin";
  const empty: AuditPage = { rows: [], total: 0, page: f.page, pageSize: AUDIT_PAGE_SIZE, table: f.table ?? null, source: f.source ?? null, tables: AUDIT_TABLES, canRead };
  if (!canRead) return empty;
  const supabase = await createClient();
  const { from, to } = pageRange(f.page, AUDIT_PAGE_SIZE);
  let q = supabase.from("audit_log").select("id, at, actor_user_id, actor_source, entity_table, entity_id, field, old_value, new_value, reason", { count: "exact" }).order("at", { ascending: false });
  if (f.table) q = q.eq("entity_table", f.table);
  if (f.source) q = q.eq("actor_source", f.source);
  const [{ data, error, count }, users] = await Promise.all([q.range(from, to), listAppUsers()]);
  if (error) throw new Error(`Could not load the audit log: ${error.message}`);
  const name = (id: string | null) => (id ? (users.find((u) => u.id === id)?.display_name ?? "a teammate") : null);
  return {
    ...empty,
    total: count ?? 0,
    rows: (data ?? []).map((r) => ({
      id: r.id,
      at: fmt(r.at) ?? "",
      actor: name(r.actor_user_id) ?? (r.actor_source === "ui" ? "a person" : r.actor_source === "job" ? "a job" : r.actor_source === "ai_agent" ? "the AI" : "a webhook"),
      source: r.actor_source,
      table: r.entity_table,
      entityId: r.entity_id,
      href: recordHref(r.entity_table, r.entity_id),
      field: r.field,
      change: r.old_value === null ? short(r.new_value) : `${short(r.old_value)} → ${short(r.new_value)}`,
      reason: r.reason,
    })),
  };
}

// ---------------------------------------------------------------------------
// Jobs
// ---------------------------------------------------------------------------
export type JobRow = { job: string; enabled: boolean; note: string | null; changedBy: string | null; changedOn: string | null; lastStatus: string | null; lastStarted: string | null; lastError: string | null; failedLast7: number };
export type JobsPage = { rows: JobRow[]; canSwitch: boolean };

export async function getJobsPage(): Promise<JobsPage> {
  const user = await requireUser();
  const supabase = await createClient();
  const since = new Date(Date.now() - 7 * 86_400_000).toISOString();
  const [switches, runs, users] = await Promise.all([
    supabase.from("job_switch").select("job, enabled, note, changed_by, changed_at").order("job"),
    supabase.from("job_run").select("job, status, started_at, error").gte("started_at", since).order("started_at", { ascending: false }).limit(1000),
    listAppUsers(),
  ]);
  if (switches.error) throw new Error(`Could not load the jobs: ${switches.error.message}`);
  const name = (id: string | null) => (id ? (users.find((u) => u.id === id)?.display_name ?? "a teammate") : null);
  const runRows = runs.data ?? [];
  return {
    canSwitch: user.tokenRole === "approver" || user.tokenRole === "admin",
    rows: (switches.data ?? []).map((s) => {
      const mine = runRows.filter((r) => r.job === s.job || r.job.startsWith(`${s.job}:`));
      const last = mine[0];
      return {
        job: s.job,
        enabled: s.enabled,
        note: s.note,
        changedBy: name(s.changed_by),
        changedOn: fmt(s.changed_at),
        lastStatus: last?.status ?? null,
        lastStarted: fmt(last?.started_at ?? null),
        lastError: last?.status === "failed" ? (last.error ?? null) : null,
        failedLast7: mine.filter((r) => r.status === "failed").length,
      };
    }),
  };
}

// ---------------------------------------------------------------------------
// Rule versions (read only: a change closes the current version and opens a new one, FR-LOOP-3)
// ---------------------------------------------------------------------------
export type RuleVersionRow = { id: string; rule: string; version: number; params: string; reason: string | null; validFrom: string | null; validTo: string | null; live: boolean };

export async function getRuleVersions(): Promise<RuleVersionRow[]> {
  await requireUser();
  const supabase = await createClient();
  const { data, error } = await supabase.from("rule_version").select("id, rule, version, params, reason, valid_from, valid_to").order("rule").order("version", { ascending: false }).limit(1000);
  if (error) throw new Error(`Could not load the rule versions: ${error.message}`);
  const now = Date.now();
  return (data ?? []).map((r) => ({
    id: r.id,
    rule: r.rule,
    version: r.version,
    params: JSON.stringify(r.params, null, 2),
    reason: r.reason,
    validFrom: fmt(r.valid_from),
    validTo: fmt(r.valid_to),
    live: Date.parse(r.valid_from) <= now && (!r.valid_to || Date.parse(r.valid_to) > now),
  }));
}
