import "server-only";
import type { Segment } from "@/shared/segment";
import { cache } from "react";
import { getKundliStatus, listAutoAcceptAccounts, type KundliStatus, type PendingReviewRow } from "@/modules/accounts/server";
import { getUpcomingEditionsWithReach } from "@/modules/events/server";
import type { LeadMissingPart } from "@/modules/leads";
import { getLeadSummary, type LeadBoardRow } from "@/modules/leads/server";
import { getCountryMarket, type CountryMarketRow } from "@/modules/markets/server";
import { getPrioritySignals, getSignalsByWeek, type SignalDetail } from "@/modules/recommendations/server";
import { requireUser } from "@/shared/auth/session";
import { getReviewCounts, type ReviewCounts } from "@/shared/review-counts";
import type { OneStepParts } from "../rules/headline";

/**
 * V7-9 Dashboard reads. Each widget reads through the owning module's server
 * entry; React `cache` shares one read per request between the KPI strip and
 * the widgets. Only reviewed data counts (rule: Pending review never counts in
 * a KPI). Every read takes the scope country (null = all countries) and, since
 * S-local-107, the DFR / SSP tab (`segment`, null = All; owner, 20 Nov 2026).
 * The Pending review card stays All: the Review queue has no DFR / SSP tab yet.
 */

const LIMIT = 5;

/** Leads in the scope: MQL and one-step counts plus the one-step rows (one read of the lead board). */
const oneStep = cache(async (scope: string | null, segment: Segment | null) => {
  const r = await getLeadSummary(scope, segment);
  const parts: OneStepParts = {};
  for (const row of r.oneStep) {
    const p = row.missing[0] as LeadMissingPart | undefined;
    if (p && row.missing.length === 1) parts[p] = (parts[p] ?? 0) + 1;
  }
  return { mql: r.counts.mql, oneStep: r.counts.one_step_away, parts, rows: r.oneStep };
});

/** Reviewed Priority signals (rule 9.15 cap applied), newest first, with the AI line and next best action for the first five. */
const prioritySignals = cache(async (scope: string | null, segment: Segment | null) => getPrioritySignals(scope, LIMIT, segment));

/** Countries in scope (one row when a country is chosen). */
const countries = cache(async (scope: string | null, segment: Segment | null): Promise<CountryMarketRow[]> => {
  const all = await getCountryMarket(segment);
  return scope ? all.filter((c) => c.code === scope) : all;
});

export type DashboardKpis = {
  mql: number;
  oneStep: number;
  parts: OneStepParts;
  prioritySignals: number;
  openDockTenders: number;
};

export async function getDashboardKpis(scope: string | null, segment: Segment | null = null): Promise<DashboardKpis> {
  await requireUser();
  const [leads, signals, rows] = await Promise.all([oneStep(scope, segment), prioritySignals(scope, segment), countries(scope, segment)]);
  return {
    mql: leads.mql,
    oneStep: leads.oneStep,
    parts: leads.parts,
    prioritySignals: signals.total,
    openDockTenders: rows.reduce((n, r) => n + r.openDockTenders, 0),
  };
}

/** Up to five reviewed Priority signals with the AI line and the next best action. */
export async function getPriorityWidget(scope: string | null, segment: Segment | null = null): Promise<{ total: number; rows: SignalDetail[] }> {
  await requireUser();
  return prioritySignals(scope, segment);
}

/** Top five countries with a dock, in the Markets order (Priority, then accounts with a dock). */
export async function getCountryWidget(scope: string | null, segment: Segment | null = null): Promise<CountryMarketRow[]> {
  await requireUser();
  const rows = await countries(scope, segment);
  return rows.filter((r) => r.bucket !== "no_dock").slice(0, LIMIT);
}

export async function getOneStepWidget(scope: string | null, segment: Segment | null = null): Promise<{ total: number; rows: LeadBoardRow[] }> {
  await requireUser();
  const r = await oneStep(scope, segment);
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

export async function getEditionsWidget(scope: string | null, segment: Segment | null = null) {
  return getUpcomingEditionsWithReach(scope, LIMIT, segment);
}

export async function getKundliWidget(scope: string | null, segment: Segment | null = null): Promise<KundliStatus> {
  return getKundliStatus(scope, segment);
}

/** Reviewed signals per week for the chart (last 12 weeks, scope country). */
export async function getSignalsWeekly(scope: string | null, segment: Segment | null = null) {
  return getSignalsByWeek(scope, 12, segment);
}
