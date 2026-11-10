import "server-only";
import { cache } from "react";
import { z } from "zod";
import { type CrmSystem } from "@/modules/crm";
import { hiddenCrmSystems } from "@/modules/crm/server";
import { requireUser } from "@/shared/auth/session";
import { getNavCounts, type NavCounts } from "@/shared/nav-counts";
import { createClient } from "@/shared/supabase/server";
import { rankReviewQueue, type ReviewQueueRow } from "../ui/steps";

/**
 * Queue sizes for the sections, once per request (the header total and
 * each section heading share it). Zeros when signed out or on error.
 * Reads cookies: call only inside <Suspense>.
 */
export const getTodoCounts = cache(async (): Promise<NavCounts> => getNavCounts());

const reviewRowSchema = z.object({
  account_id: z.uuid(),
  canonical_name: z.string(),
  country_code: z.string().nullable(),
  open_answers: z.coerce.number().int().min(0),
  lead_answers: z.coerce.number().int().min(0),
  flagged_answers: z.coerce.number().int().min(0),
  oldest_at: z.string(),
});

/**
 * Agencies with changes: one row per agency with answers waiting
 * (`v_review_queue`), ranked could-change-the-lead → flagged → oldest.
 *
 * LOCAL QUERY (P6d): the accounts module is to export `listReviewQueue` from
 * `@/modules/accounts/server`; it did not exist when this was written. Swap
 * this for it once it lands (todo owns no tables).
 */
export async function listAgenciesWithChanges(
  limit: number,
  opts: { showCrm?: boolean; origin?: "ai" | "import" | "manual" } = {},
): Promise<{ rows: ReviewQueueRow[]; total: number; hiddenCount: number; hiddenSystems: CrmSystem[] }> {
  await requireUser();
  const supabase = await createClient();
  const size = Math.min(Math.max(1, Math.floor(limit)), 100);
  // S-local-15: agencies in a CRM hidden by default stay out unless asked.
  const hidden = opts.showCrm ? [] : await hiddenCrmSystems();
  let query = supabase
    .from("v_review_queue")
    .select("account_id, canonical_name, country_code, open_answers, lead_answers, flagged_answers, oldest_at", { count: "exact" });
  // FR-AIC-6: only accounts with pending suggestions of this origin.
  if (opts.origin) {
    const ids = await supabase.from("research_answer").select("account_id").eq("status", "proposed").eq("origin", opts.origin).not("account_id", "is", null).limit(1000);
    if (ids.error) throw new Error(`Could not filter by source: ${ids.error.message}`);
    const accountIds = [...new Set((ids.data ?? []).flatMap((r) => (r.account_id ? [r.account_id] : [])))];
    if (accountIds.length === 0) return { rows: [], total: 0, hiddenCount: 0, hiddenSystems: hidden };
    query = query.in("account_id", accountIds);
  }
  for (const s of hidden) query = query.or(`crm_systems.is.null,crm_systems.not.cs.{${s}}`);
  const { data, error, count } = await query
    .order("lead_answers", { ascending: false })
    .order("flagged_answers", { ascending: false })
    .order("oldest_at", { ascending: true })
    .range(0, size - 1);
  if (error) throw new Error(`Could not load the agencies with changes: ${error.message}`);
  let hiddenCount = 0;
  if (hidden.length > 0) {
    const all = await supabase.from("v_review_queue").select("account_id", { count: "exact", head: true }).overlaps("crm_systems", hidden);
    if (all.error) throw new Error(`Could not count hidden agencies: ${all.error.message}`);
    hiddenCount = all.count ?? 0;
  }
  const rows = z
    .array(reviewRowSchema)
    .parse(data ?? [])
    .map((r) => ({
      accountId: r.account_id,
      name: r.canonical_name,
      country: r.country_code,
      openAnswers: r.open_answers,
      leadAnswers: r.lead_answers,
      flaggedAnswers: r.flagged_answers,
      oldestAt: r.oldest_at,
    }));
  return { rows: rankReviewQueue(rows), total: count ?? rows.length, hiddenCount, hiddenSystems: hidden };
}
