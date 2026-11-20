import "server-only";
import type { Segment } from "@/shared/segment";
import { cache } from "react";
import { z } from "zod";
import { listAppUsers } from "@/modules/admin/server";
import { CONFIDENCE_LABELS, type Confidence } from "@/modules/claims";
import { nextBestAction } from "@/modules/recommendations";
import { requireUser } from "@/shared/auth/session";
import { selectAll } from "@/shared/paging";
import { createClient } from "@/shared/supabase/server";
import { WITH_SALES_COLUMNS, withSalesAccountIds } from "@/shared/with-sales";
import { BOARD_COLUMNS, LEAD_STATES, type BoardColumnKey, type LeadState } from "../rules/board-column";
import { isDockVendor, type LeadMissingPart } from "../rules/qualification";
import { LEAD_CLOSE_REASONS, LEAD_STATUSES } from "../rules/vocab";

/**
 * V7-4 reads for `/leads` (list and board) from `v_lead_board` (S-local-34).
 * Read-only; RLS applies (security_invoker view). Every value is CODE
 * (computed from accepted facts) or FACT; the Next step is the fixed
 * `nextBestAction` mapping (owner decision 14), never AI.
 */

const MISSING = ["confirmed_dji_dock", "dji_dock_not_live", "dji_dock_too_old", "approachable_champion", "tier"] as const;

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
  disqualify_reason: z.enum(LEAD_CLOSE_REASONS).nullable(),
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
  disqualifyReason: (typeof LEAD_CLOSE_REASONS)[number] | null;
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
  /** Column sort from the table header (`?sort=` / `?dir=`); default Tier ascending (Tier 1 first, then score). */
  sort?: { key: LeadSortKey; dir: "asc" | "desc" };
  /** S-local-107: dfr | ssp, null = All (owner, 20 Nov 2026). */
  segment?: Segment | null;
};

/** Leads table columns that sort in the database (the rest are worked out per page and cannot sort the whole list). */
export const LEAD_SORT_KEYS = ["account", "tier"] as const;
export type LeadSortKey = (typeof LEAD_SORT_KEYS)[number];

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

/**
 * Accounts with an open FlytForce deal or a live FlytForce customer (owner, 18 Nov 2026): sales owns them, so the
 * Leads table, its counts and the board leave them out. Reads `crm_link` read-only (as `account-qualification.ts`).
 */
const withSalesIds = cache(async (): Promise<Set<string>> => {
  const supabase = await createClient();
  const rows = await selectAll(
    (from, to) => supabase.from("crm_link").select(WITH_SALES_COLUMNS).eq("crm_system", "flytforce").not("account_id", "is", null).is("gone_at", null).order("id").range(from, to),
    { what: "FlytForce records" },
  );
  return withSalesAccountIds(rows);
});

/** PostgREST `not in` list for the with-sales ids (uuids only, so no quoting needed). */
const notInList = (ids: Set<string>) => `(${[...ids].join(",")})`;

/** Quick view counts (MQL / One step away / Candidates / Disqualified) over every row of the scope (paged). */
async function stateCounts(scopeCountry: string | null, segment: Segment | null = null): Promise<{ counts: Record<LeadState, number> }> {
  const withSales = await withSalesIds();
  const supabase = await createClient();
  // S-local-95: one grouped read (lead_state_counts) instead of every v_lead_board row; each page of that view
  // re-ran the whole view. The accounts sales owns are still decided here (withSalesAccountIds) and passed in.
  const { data, error } = await supabase.rpc("lead_state_counts", { p_country: scopeCountry ?? undefined, p_exclude: [...withSales], p_segment: segment ?? undefined });
  if (error) throw new Error(`Could not count the leads: ${error.message}`);
  const counts: Record<LeadState, number> = { mql: 0, one_step_away: 0, candidate: 0, disqualified: 0 };
  for (const r of z.array(z.object({ lead_state: z.string().nullable(), n: z.coerce.number().int().min(0) })).parse(data ?? [])) {
    const s = z.enum(LEAD_STATES).safeParse(r.lead_state);
    if (s.success) counts[s.data] += r.n;
  }
  return { counts };
}

/** Every account id in one lead state within the scope (paged; the Qualify modal's candidates). */
export async function listLeadIds(scopeCountry: string | null, state: LeadState): Promise<string[]> {
  await requireUser();
  const withSales = await withSalesIds();
  const supabase = await createClient();
  const rows = await selectAll(
    (from, to) => {
      let q = supabase.from("v_lead_board").select("account_id").eq("lead_state", state).order("account_id").range(from, to);
      if (scopeCountry) q = q.eq("country_code", scopeCountry);
      return q;
    },
    { what: "lead accounts" },
  );
  return rows.flatMap((r) => (r.account_id && !withSales.has(r.account_id) ? [r.account_id] : []));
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
  const withSales = await withSalesIds();
  let q = supabase.from("v_lead_board").select(COLUMNS, { count: "exact" });
  if (withSales.size) q = q.not("account_id", "in", notInList(withSales));
  const country = f.scopeCountry ?? (/^[A-Z]{2}$/.test(f.country) ? f.country : null);
  if (country) q = q.eq("country_code", country);
  if (f.segment) q = q.eq("segment", f.segment);
  if (f.view === "open") q = q.neq("lead_state", "disqualified");
  else if (f.view !== "all") q = q.eq("lead_state", f.view);
  if (z.uuid().safeParse(f.owner).success) q = q.eq("owner_user_id", f.owner);
  if (f.tier === "1" || f.tier === "2") q = q.eq("tier", Number(f.tier));
  if (f.q) q = q.ilike("account_name", `%${f.q.replace(/[%_,()]/g, " ")}%`);
  const asc = (f.sort?.dir ?? "asc") === "asc";
  const ordered =
    f.sort?.key === "account"
      ? q.order("account_name", { ascending: asc })
      : q
          .order("tier", { ascending: asc, nullsFirst: false })
          .order("score", { ascending: !asc, nullsFirst: false })
          .order("account_name");
  const [res, { counts }, owners] = await Promise.all([
    ordered.range(f.offset, f.offset + f.limit - 1),
    stateCounts(f.scopeCountry, f.segment ?? null),
    ownerNames(),
  ]);
  if (res.error) throw new Error(`Could not load the leads: ${res.error.message}`);
  const base = z.array(boardRow).parse(res.data ?? []).map((r) => toRow(r, owners));
  const rows = await withExtras(base);
  const ownerOptions = [...owners.entries()].map(([value, label]) => ({ value, label })).sort((a, b) => a.label.localeCompare(b.label));
  return { rows, total: res.count ?? rows.length, counts, ownerOptions };
}

/**
 * Dashboard (remediation plan Phase 5): the quick view counts and the One step away rows in one read of
 * `v_lead_board` (a small set), in parallel with the with-sales ids. Same rows and counts as `listLeads`, without
 * the per-row Evidence and Next step columns the Dashboard does not show.
 */
export async function getLeadSummary(scopeCountry: string | null, segment: Segment | null = null): Promise<{ counts: Record<LeadState, number>; oneStep: LeadBoardRow[] }> {
  await requireUser();
  const supabase = await createClient();
  // S-local-95: the counts from one grouped read and only the One step away rows (before: every v_lead_board row).
  const [{ counts }, raw, owners, withSales] = await Promise.all([
    stateCounts(scopeCountry, segment),
    selectAll(
      (from, to) => {
        let q = supabase.from("v_lead_board").select(COLUMNS).eq("lead_state", "one_step_away").order("account_id").range(from, to);
        if (scopeCountry) q = q.eq("country_code", scopeCountry);
        if (segment) q = q.eq("segment", segment);
        return q;
      },
      { what: "leads one step away" },
    ),
    ownerNames(),
    withSalesIds(),
  ]);
  const oneStep = z
    .array(boardRow)
    .parse(raw)
    .filter((r) => !withSales.has(r.account_id))
    .map((r) => toRow(r, owners))
    .sort((a, b) => (a.tier ?? 9) - (b.tier ?? 9) || (b.score ?? -1) - (a.score ?? -1) || a.name.localeCompare(b.name));
  return { counts, oneStep };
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
    supabase.from("v_tender_list").select("id, account_id, bid_stage, triage_status, word_sort").eq("lifecycle", "open").in("account_id", ids).limit(1000),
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
    const undecidedRows = (tenders.data ?? []).filter(
      (t) => t.account_id === r.accountId && (!t.bid_stage || t.bid_stage === "undecided") && t.triage_status !== "dismissed" && t.word_sort !== "noise",
    );
    const undecided = undecidedRows.length;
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
            undecidedTenderId: undecidedRows[0]?.id ?? null,
            pendingSuggestions: openAnswers.get(r.accountId) ?? 0,
            staleContactPersonId: null,
          });
    return { ...r, evidence: best, next };
  });
}

/** `/leads?view=board`: every row in the scope, grouped by board column, with the next event edition each account attends. */
export async function getLeadBoard(scopeCountry: string | null, segment: Segment | null = null): Promise<{
  columns: Record<BoardColumnKey, Array<LeadBoardRow & { event: string | null }>>;
}> {
  await requireUser();
  const supabase = await createClient();
  const [raw, owners] = await Promise.all([
    selectAll(
      (from, to) => {
        let q = supabase.from("v_lead_board").select(COLUMNS).order("tier", { ascending: true, nullsFirst: false }).order("score", { ascending: false, nullsFirst: false }).order("account_id").range(from, to);
        if (scopeCountry) q = q.eq("country_code", scopeCountry);
        if (segment) q = q.eq("segment", segment);
        return q;
      },
      { what: "board rows" },
    ),
    ownerNames(),
  ]);
  const withSales = await withSalesIds();
  const rows = z
    .array(boardRow)
    .parse(raw)
    .filter((r) => !withSales.has(r.account_id))
    .map((r) => toRow(r, owners));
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
