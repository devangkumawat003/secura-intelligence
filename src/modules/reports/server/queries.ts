import "server-only";
import { z } from "zod";
import { requireUser } from "@/shared/auth/session";
import { selectAll } from "@/shared/paging";
import { createClient } from "@/shared/supabase/server";
import { countByWeek, lastWeeks } from "../rules/weeks";

/**
 * Reports (P12, PRD 15.2), read only:
 *  - Weekly output: facts triaged (audit 'triage' rows), AI suggestions
 *    approved, leads qualified, briefs Ready, per week (8 weeks). Sent /
 *    replies / meetings are on hold (owner decision 1).
 *  - Claim quality: sample precision (not built: shown as not measured),
 *    facts whose sources disagree, Deployed stages with no recent evidence,
 *    tier mix.
 *  - AI and collectors: reviewed AI suggestions and approval rate (30 days),
 *    cost per approved suggestion (AI + feed cost / approved), switches off,
 *    each feed's pages, pages with a fact, yield and cost this month.
 */
export const REPORT_TABS = ["weekly", "quality", "ai"] as const;
export type ReportTab = (typeof REPORT_TABS)[number];

export type WeeklyRow = { week: string; triaged: number; accepted: number; qualified: number; ready: number };
export type QualityView = { contradicted: number; staleStages: number; tiers: { tier: number | null; count: number }[] };
export type FeedRow = { id: string; name: string; lane: string; pagesMonth: number; withFacts: number; pagesTotal: number; yield: number | null; costMonth: number };
export type AiReportView = { decided: number; approved: number; rate: number | null; costPerApproved: number | null; switchesOff: number; feeds: FeedRow[] };

const DAY = 86_400_000;

export async function getWeeklyOutput(weeksBack = 8): Promise<WeeklyRow[]> {
  await requireUser();
  const supabase = await createClient();
  const now = new Date();
  const weeks = lastWeeks(now, weeksBack);
  const since = `${weeks[weeks.length - 1]}T00:00:00Z`;
  const [triage, accepted, leads, briefs] = await Promise.all([
    selectAll((f, t) => supabase.from("audit_log").select("at").eq("entity_table", "claim").eq("field", "triage").gte("at", since).order("at").order("id").range(f, t), { what: "triage rows", cap: 100_000 }),
    selectAll((f, t) => supabase.from("research_answer").select("at:decided_at").in("status", ["accepted", "edited"]).gte("decided_at", since).order("decided_at").order("id").range(f, t), { what: "approved suggestions", cap: 100_000 }),
    selectAll((f, t) => supabase.from("lead").select("at:qualified_at").gte("qualified_at", since).order("qualified_at").order("id").range(f, t), { what: "leads" }),
    selectAll((f, t) => supabase.from("brief").select("at:ready_at").gte("ready_at", since).order("ready_at").order("id").range(f, t), { what: "briefs" }),
  ]);
  const by = (rows: { at: string | null }[]) => countByWeek(rows.map((r) => r.at), weeks);
  const [tr, ac, ql, rd] = [by(triage), by(accepted), by(leads), by(briefs)];
  return weeks.map((w) => ({ week: w, triaged: tr[w] ?? 0, accepted: ac[w] ?? 0, qualified: ql[w] ?? 0, ready: rd[w] ?? 0 }));
}

export async function getClaimQuality(): Promise<QualityView> {
  await requireUser();
  const supabase = await createClient();
  const [contra, stale, tiers] = await Promise.all([
    supabase.from("claim").select("id", { count: "exact", head: true }).neq("status", "archived").or("confidence.eq.sources_disagree,confidence_override.eq.sources_disagree"),
    supabase.from("v_dfr_account_profile").select("account_id", { count: "exact", head: true }).eq("stage_stale", true),
    selectAll((f, t) => supabase.from("v_dfr_account_profile").select("tier").eq("kind", "agency").order("account_id").range(f, t), { what: "agencies", cap: 100_000 }),
  ]);
  if (contra.error || stale.error) throw new Error(`Could not load claim quality: ${contra.error?.message ?? stale.error?.message}`);
  const mix = new Map<number | null, number>();
  for (const r of tiers) mix.set(r.tier, (mix.get(r.tier) ?? 0) + 1);
  return {
    contradicted: contra.count ?? 0,
    staleStages: stale.count ?? 0,
    tiers: [1, 2, 3, null].map((t) => ({ tier: t, count: mix.get(t) ?? 0 })),
  };
}

const feedRow = z.object({ feed_id: z.uuid(), name: z.string(), lane: z.string(), pages_month: z.coerce.number().nullable(), pages_with_facts: z.coerce.number().nullable(), pages_total: z.coerce.number().nullable(), cost_month_usd: z.coerce.number().nullable(), enabled: z.boolean().nullable() });

export async function getAiReport(): Promise<AiReportView> {
  await requireUser();
  const supabase = await createClient();
  const since = new Date(Date.now() - 30 * DAY).toISOString();
  const [decided, aiCost, off, feeds] = await Promise.all([
    selectAll((f, t) => supabase.from("research_answer").select("status").eq("origin", "ai").neq("status", "proposed").gte("decided_at", since).order("id").range(f, t), { what: "AI suggestions", cap: 100_000 }),
    selectAll((f, t) => supabase.from("ai_run").select("cost_usd").gte("started_at", since).order("id").range(f, t), { what: "AI runs", cap: 200_000 }),
    supabase.from("ai_switch").select("key", { count: "exact", head: true }).eq("enabled", false),
    selectAll((f, t) => supabase.from("v_feed_health").select("feed_id, name, lane, pages_month, pages_with_facts, pages_total, cost_month_usd, enabled").eq("enabled", true).order("name").order("feed_id").range(f, t), { what: "feeds", cap: 200_000 }),
  ]);
  const approved = decided.filter((r) => r.status === "accepted" || r.status === "edited").length;
  const feedRows = z.array(feedRow).parse(feeds).map((r) => ({
    id: r.feed_id,
    name: r.name,
    lane: r.lane,
    pagesMonth: r.pages_month ?? 0,
    withFacts: r.pages_with_facts ?? 0,
    pagesTotal: r.pages_total ?? 0,
    yield: r.pages_total ? (r.pages_with_facts ?? 0) / r.pages_total : null,
    costMonth: r.cost_month_usd ?? 0,
  }));
  const cost = aiCost.reduce((n, r) => n + Number(r.cost_usd ?? 0), 0) + feedRows.reduce((n, r) => n + r.costMonth, 0);
  return {
    decided: decided.length,
    approved,
    rate: decided.length ? approved / decided.length : null,
    costPerApproved: approved ? cost / approved : null,
    switchesOff: off.count ?? 0,
    feeds: feedRows.sort((a, b) => b.pagesMonth - a.pagesMonth),
  };
}
