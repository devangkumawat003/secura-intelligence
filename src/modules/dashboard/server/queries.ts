import "server-only";
import { cache } from "react";
import { getKundliStatus, listAutoAcceptAccounts, type KundliStatus, type PendingReviewRow } from "@/modules/accounts/server";
import { getUpcomingEditionsWithReach } from "@/modules/events/server";
import type { LeadMissingPart } from "@/modules/leads";
import { getLeadSummary, type LeadBoardRow } from "@/modules/leads/server";
import { getCountryMarket, type CountryMarketRow } from "@/modules/markets/server";
import { getPrioritySignals, getSignalsByWeek, type SignalDetail } from "@/modules/recommendations/server";
import { requireUser } from "@/shared/auth/session";
import { getReviewCounts, type ReviewCounts } from "@/shared/review-counts";
import { createClient } from "@/shared/supabase/server";
import type { OneStepParts } from "../rules/headline";

/**
 * V7-9 Dashboard reads. Each widget reads through the owning module's server
 * entry; React `cache` shares one read per request between the KPI strip and
 * the widgets. Only reviewed data counts (rule: Pending review never counts in
 * a KPI). Every read takes the scope country (null = all countries).
 */

const LIMIT = 5;

/** Leads in the scope: MQL and one-step counts plus the one-step rows (one read of the lead board). */
const oneStep = cache(async (scope: string | null) => {
  const r = await getLeadSummary(scope);
  const parts: OneStepParts = {};
  for (const row of r.oneStep) {
    const p = row.missing[0] as LeadMissingPart | undefined;
    if (p && row.missing.length === 1) parts[p] = (parts[p] ?? 0) + 1;
  }
  return { mql: r.counts.mql, oneStep: r.counts.one_step_away, parts, rows: r.oneStep };
});

/** Reviewed Priority signals (rule 9.15 cap applied), newest first, with the AI line and next best action for the first five. */
const prioritySignals = cache(async (scope: string | null) => getPrioritySignals(scope, LIMIT));

/** Countries in scope (one row when a country is chosen). */
const countries = cache(async (scope: string | null): Promise<CountryMarketRow[]> => {
  const all = await getCountryMarket();
  return scope ? all.filter((c) => c.code === scope) : all;
});

export type DashboardKpis = {
  mql: number;
  oneStep: number;
  parts: OneStepParts;
  prioritySignals: number;
  openDockTenders: number;
};

export async function getDashboardKpis(scope: string | null): Promise<DashboardKpis> {
  await requireUser();
  const [leads, signals, rows] = await Promise.all([oneStep(scope), prioritySignals(scope), countries(scope)]);
  return {
    mql: leads.mql,
    oneStep: leads.oneStep,
    parts: leads.parts,
    prioritySignals: signals.total,
    openDockTenders: rows.reduce((n, r) => n + r.openDockTenders, 0),
  };
}

/** Up to five reviewed Priority signals with the AI line and the next best action. */
export async function getPriorityWidget(scope: string | null): Promise<{ total: number; rows: SignalDetail[] }> {
  await requireUser();
  return prioritySignals(scope);
}

/** Top five countries with a dock, in the Markets order (Priority, then accounts with a dock). */
export async function getCountryWidget(scope: string | null): Promise<CountryMarketRow[]> {
  await requireUser();
  const rows = await countries(scope);
  return rows.filter((r) => r.bucket !== "no_dock").slice(0, LIMIT);
}

export async function getOneStepWidget(scope: string | null): Promise<{ total: number; rows: LeadBoardRow[] }> {
  await requireUser();
  const r = await oneStep(scope);
  return { total: r.oneStep, rows: r.rows.slice(0, LIMIT) };
}

/**
 * The Dashboard's Pending review card: the same counts as the sidebar badge, the bell and the Review queue tabs
 * (`getReviewCounts`, S-local-80; every tab in the Scope country), plus the first five accounts with items added
 * automatically.
 */
export async function getWaitingWidget(scope: string | null): Promise<{ counts: ReviewCounts; auto: { rows: PendingReviewRow[]; total: number } }> {
  await requireUser();
  const [counts, auto] = await Promise.all([getReviewCounts(scope), listAutoAcceptAccounts({ scope, offset: 0, pageSize: LIMIT })]);
  return { counts, auto };
}

export async function getEditionsWidget(scope: string | null) {
  return getUpcomingEditionsWithReach(scope, LIMIT);
}

export async function getKundliWidget(scope: string | null): Promise<KundliStatus> {
  return getKundliStatus(scope);
}

/** The line under the title: newest accepted fact and the last nightly scoring run (tiers are written by job account_scoring, not detect_changes). */
export async function getDashboardAsOf(): Promise<{ factsUpTo: string | null; tiersUpdated: string | null }> {
  await requireUser();
  const supabase = await createClient();
  const [fact, job] = await Promise.all([
    supabase.from("claim").select("created_at").neq("status", "archived").order("created_at", { ascending: false }).limit(1).maybeSingle(),
    supabase.from("job_run").select("finished_at").eq("job", "account_scoring").eq("status", "succeeded").not("finished_at", "is", null).order("finished_at", { ascending: false }).limit(1).maybeSingle(),
  ]);
  return { factsUpTo: fact.data?.created_at ?? null, tiersUpdated: job.data?.finished_at ?? null };
}

/** Reviewed signals per week for the chart (last 12 weeks, scope country). */
export async function getSignalsWeekly(scope: string | null) {
  return getSignalsByWeek(scope, 12);
}
