import "server-only";
import { cache } from "react";
import { z } from "zod";
import { listAppUsers } from "@/modules/admin/server";
import { CONFIDENCE_LABELS, type Confidence } from "@/modules/claims";
import { nextBestAction } from "@/modules/recommendations";
import { requireUser } from "@/shared/auth/session";
import { selectAll } from "@/shared/paging";
import { createClient } from "@/shared/supabase/server";
import { BOARD_COLUMNS, LEAD_STATES, type BoardColumnKey, type LeadState } from "../rules/board-column";
import { isDockVendor, type LeadMissingPart } from "../rules/qualification";
import { DISQUALIFY_REASONS, LEAD_STATUSES } from "../rules/vocab";

/**
 * V7-4 reads for `/leads` (list and board) from `v_lead_board` (S-local-34).
 * Read-only; RLS applies (security_invoker view). Every value is CODE
 * (computed from accepted facts) or FACT; the Next step is the fixed
 * `nextBestAction` mapping (owner decision 14), never AI.
 */

const MISSING = ["confirmed_dji_dock", "approachable_champion", "scuba_tier"] as const;

const boardRow = z.object({
  account_id: z.uuid(),
  account_name: z.string(),
  country_code: z.string().nullable(),
  owner_user_id: z.uuid().nullable(),
  agency_type: z.string().nullable(),
  tier: z.number().int().nullable(),
  score: z.number().nullable(),
  dock_claim_id: z.uuid().nullable(),
  approachable_contacts: z.number().int(),
  missing: z.array(z.enum(MISSING)),
  lead_id: z.uuid().nullable(),
  lead_status: z.enum(LEAD_STATUSES).nullable(),
  disqualify_reason: z.enum(DISQUALIFY_REASONS).nullable(),
  qualified_at: z.string().nullable(),
  disqualified_at: z.string().nullable(),
  in_campaign: z.boolean(),
  deal_crm_system: z.enum(["argus", "flytforce"]).nullable(),
  deal_crm_status: z.string().nullable(),
  lead_state: z.enum(LEAD_STATES),
  board_column: z.enum(BOARD_COLUMNS),
});
type BoardRowDb = z.infer<typeof boardRow>;
const COLUMNS =
  "account_id, account_name, country_code, owner_user_id, agency_type, tier, score, dock_claim_id, approachable_contacts, missing, lead_id, lead_status, disqualify_reason, qualified_at, disqualified_at, in_campaign, deal_crm_system, deal_crm_status, lead_state, board_column";

export type LeadBoardRow = {
  accountId: string;
  name: string;
  countryCode: string | null;
  agencyType: string | null;
  tier: number | null;
  score: number | null;
  ownerName: string | null;
  missing: LeadMissingPart[];
  leadId: string | null;
  leadState: LeadState;
  column: BoardColumnKey;
  disqualifyReason: (typeof DISQUALIFY_REASONS)[number] | null;
  qualifiedAt: string | null;
  disqualifiedAt: string | null;
  deal: { system: "argus" | "flytforce"; status: string | null } | null;
};

export type LeadListRow = LeadBoardRow & {
  evidence: Confidence | null;
  next: { kind: NonNullable<ReturnType<typeof nextBestAction>>["kind"]; href: string } | null;
};

export type LeadListFilters = {
  scopeCountry: string | null;
  view: LeadState | "open" | "all";
  country: string;
  owner: string;
  tier: string;
  q: string;
  offset: number;
  limit: number;
};

const ownerNames = cache(async () => {
  const users = await listAppUsers();
  return new Map(users.map((u) => [u.id, u.display_name ?? u.email]));
});

function toRow(r: BoardRowDb, owners: Map<string, string>): LeadBoardRow {
  return {
    accountId: r.account_id,
    name: r.account_name,
    countryCode: r.country_code,
    agencyType: r.agency_type,
    tier: r.tier,
    score: r.score,
    ownerName: r.owner_user_id ? (owners.get(r.owner_user_id) ?? null) : null,
    missing: r.missing,
    leadId: r.lead_id,
    leadState: r.lead_state,
    column: r.board_column,
    disqualifyReason: r.disqualify_reason,
    qualifiedAt: r.qualified_at,
    disqualifiedAt: r.disqualified_at,
    deal: r.deal_crm_system ? { system: r.deal_crm_system, status: r.deal_crm_status } : null,
  };
}

/** Quick view counts (MQL / One step away / Candidates / Disqualified) within the scope country. */
async function stateCounts(scopeCountry: string | null): Promise<Record<LeadState, number>> {
  const supabase = await createClient();
  const rows = await selectAll(
    (from, to) => {
      let q = supabase.from("v_lead_board").select("account_id, lead_state").order("account_id").range(from, to);
      if (scopeCountry) q = q.eq("country_code", scopeCountry);
      return q;
    },
    { what: "lead states" },
  );
  const out: Record<LeadState, number> = { mql: 0, one_step_away: 0, candidate: 0, disqualified: 0 };
  for (const r of rows) {
    const s = z.enum(LEAD_STATES).safeParse(r.lead_state);
    if (s.success) out[s.data] += 1;
  }
  return out;
}

/** `/leads` list: one page of rows, the quick view counts and the filter options. */
export async function listLeads(f: LeadListFilters): Promise<{
  rows: LeadListRow[];
  total: number;
  counts: Record<LeadState, number>;
  ownerOptions: Array<{ value: string; label: string }>;
}> {
  await requireUser();
  const supabase = await createClient();
  let q = supabase.from("v_lead_board").select(COLUMNS, { count: "exact" });
  const country = f.scopeCountry ?? (/^[A-Z]{2}$/.test(f.country) ? f.country : null);
  if (country) q = q.eq("country_code", country);
  if (f.view === "open") q = q.neq("lead_state", "disqualified");
  else if (f.view !== "all") q = q.eq("lead_state", f.view);
  if (z.uuid().safeParse(f.owner).success) q = q.eq("owner_user_id", f.owner);
  if (f.tier === "1" || f.tier === "2") q = q.eq("tier", Number(f.tier));
  if (f.q) q = q.ilike("account_name", `%${f.q.replace(/[%_,()]/g, " ")}%`);
  const [res, counts, owners] = await Promise.all([
    q
      .order("tier", { ascending: true, nullsFirst: false })
      .order("score", { ascending: false, nullsFirst: false })
      .order("account_name")
      .range(f.offset, f.offset + f.limit - 1),
    stateCounts(f.scopeCountry),
    ownerNames(),
  ]);
  if (res.error) throw new Error(`Could not load the leads: ${res.error.message}`);
  const base = z.array(boardRow).parse(res.data ?? []).map((r) => toRow(r, owners));
  const rows = await withExtras(base);
  const ownerOptions = [...owners.entries()].map(([value, label]) => ({ value, label })).sort((a, b) => a.label.localeCompare(b.label));
  return { rows, total: res.count ?? rows.length, counts, ownerOptions };
}

const dockClaim = z.object({
  subject_account_id: z.uuid(),
  confidence: z.enum(CONFIDENCE_LABELS),
  confidence_override: z.enum(CONFIDENCE_LABELS).nullable(),
  value: z.object({ vendor: z.string() }).loose(),
});
const RANK: Record<Confidence, number> = { verified: 3, likely: 2, single_weak_source: 1, sources_disagree: 0 };

/** Evidence (best DJI dock fact of the account) and the Next step for one page of rows. */
async function withExtras(rows: LeadBoardRow[]): Promise<LeadListRow[]> {
  if (rows.length === 0) return [];
  const supabase = await createClient();
  const ids = rows.map((r) => r.accountId);
  const leadIds = rows.map((r) => r.leadId).filter((v): v is string => v !== null);
  const [docks, queue, tenders, leads] = await Promise.all([
    supabase.from("claim").select("subject_account_id, confidence, confidence_override, value").eq("claim_type", "dock_deployment").neq("status", "archived").in("subject_account_id", ids).limit(1000),
    supabase.from("v_review_queue").select("account_id, open_answers").in("account_id", ids).limit(1000),
    supabase.from("v_tender_list").select("account_id, bid_stage, triage_status, word_sort").eq("lifecycle", "open").in("account_id", ids).limit(1000),
    leadIds.length ? supabase.from("lead").select("id, brief_id").in("id", leadIds).limit(1000) : Promise.resolve({ data: [], error: null }),
  ]);
  for (const r of [docks, queue, tenders, leads]) if (r.error) throw new Error(`Could not load the lead columns: ${r.error.message}`);
  const claims = z.array(dockClaim).parse(docks.data ?? []);
  const openAnswers = new Map((queue.data ?? []).map((q) => [q.account_id, q.open_answers ?? 0]));
  const briefOf = new Map((leads.data ?? []).map((l) => [l.id, l.brief_id]));
  return rows.map((r) => {
    let best: Confidence | null = null;
    for (const c of claims) {
      if (c.subject_account_id !== r.accountId || !isDockVendor(c.value.vendor, ["DJI"])) continue;
      const conf = c.confidence_override ?? c.confidence;
      if (best === null || RANK[conf] > RANK[best]) best = conf;
    }
    const undecided = (tenders.data ?? []).filter(
      (t) => t.account_id === r.accountId && (!t.bid_stage || t.bid_stage === "undecided") && t.triage_status !== "dismissed" && t.word_sort !== "noise",
    ).length;
    const open = r.leadState === "mql" ? r.leadId : null;
    const next =
      r.deal || r.leadState === "disqualified"
        ? null
        : nextBestAction({
            accountId: r.accountId,
            tier: r.tier,
            missing: open ? [] : r.missing,
            openLeadId: open,
            openLeadHasBrief: open ? Boolean(briefOf.get(open)) : false,
            undecidedTenders: undecided,
            pendingSuggestions: openAnswers.get(r.accountId) ?? 0,
            staleContactPersonId: null,
          });
    return { ...r, evidence: best, next };
  });
}

/** `/leads?view=board`: every row in the scope, grouped by board column, with the next event edition each account attends. */
export async function getLeadBoard(scopeCountry: string | null): Promise<{
  columns: Record<BoardColumnKey, Array<LeadBoardRow & { event: string | null }>>;
}> {
  await requireUser();
  const supabase = await createClient();
  const [raw, owners] = await Promise.all([
    selectAll(
      (from, to) => {
        let q = supabase.from("v_lead_board").select(COLUMNS).order("tier", { ascending: true, nullsFirst: false }).order("score", { ascending: false, nullsFirst: false }).order("account_id").range(from, to);
        if (scopeCountry) q = q.eq("country_code", scopeCountry);
        return q;
      },
      { what: "board rows" },
    ),
    ownerNames(),
  ]);
  const rows = z.array(boardRow).parse(raw).map((r) => toRow(r, owners));
  const ids = rows.map((r) => r.accountId);
  const today = new Date().toISOString().slice(0, 10);
  const events = ids.length
    ? await supabase.from("v_event_accounts").select("account_id, edition_label, start_date").in("account_id", ids).gte("start_date", today).order("start_date").limit(1000)
    : { data: [], error: null };
  if (events.error) throw new Error(`Could not load event attendance: ${events.error.message}`);
  const nextEvent = new Map<string, string>();
  for (const e of events.data ?? []) if (e.account_id && e.edition_label && !nextEvent.has(e.account_id)) nextEvent.set(e.account_id, e.edition_label);
  const columns = Object.fromEntries(BOARD_COLUMNS.map((c) => [c, [] as Array<LeadBoardRow & { event: string | null }>])) as Record<
    BoardColumnKey,
    Array<LeadBoardRow & { event: string | null }>
  >;
  for (const r of rows) columns[r.column].push({ ...r, event: nextEvent.get(r.accountId) ?? null });
  return { columns };
}

/** Can this user qualify or disqualify (approver or admin; the RPC refuses a member)? */
export async function canQualifyLeads(): Promise<boolean> {
  const user = await requireUser();
  return user.tokenRole === "approver" || user.tokenRole === "admin";
}
