import "server-only";
import { unstable_rethrow } from "next/navigation";
import { cache } from "react";
import { z } from "zod";
import { CONFIDENCE_LABELS, dockSummary, type Confidence, type DockSummary } from "@/modules/claims";
import { listAppUsers } from "@/modules/admin/server";
import { nextBestAction } from "@/modules/recommendations";
import type { LeadMissingPart } from "@/modules/leads";
import { requireUser } from "@/shared/auth/session";
import { inChunks, selectAll, selectIn } from "@/shared/paging";
import { loadRuleParams } from "@/shared/rule-params";
import { createClient } from "@/shared/supabase/server";
import { PRIORITY_WORDS } from "@/shared/ui/words";
import { historyValue } from "../rules/history-words";
import { DEFAULT_FRESHNESS_PARAMS, freshnessBand, freshnessParamsSchema, newestDate, type FreshnessBand, type FreshnessParams } from "../rules/freshness";
import type { AccountListRow } from "./types";

/**
 * V7-2 reads for the Accounts list and the Account record (boards V7_Accounts,
 * V7_Acc*, V7_KundliView). Read-only; RLS applies. Every value here is CODE
 * (computed from accepted facts) or FACT; nothing is AI-written.
 */
type Supabase = Awaited<ReturnType<typeof createClient>>;

const CONF_RANK: Record<Confidence, number> = { verified: 3, likely: 2, single_weak_source: 1, sources_disagree: 0 };

/** Rule 9.5 cut-offs from `rule_version 'freshness'` (defaults when missing). */
export const loadFreshnessParams = cache(async (): Promise<FreshnessParams> => {
  const supabase = await createClient();
  // A bad row throws (remediation plan Phase 6); it used to show the default bands in silence.
  return (await loadRuleParams(supabase, "freshness", freshnessParamsSchema, { defaults: DEFAULT_FRESHNESS_PARAMS })).params;
});

export type EvidenceCell = { value: Confidence; setByHand: boolean } | null;
export type TopContact = { personId: string; name: string; status: string | null; emailState: string; title: string | null } | null;
export type V7RowExtras = {
  evidence: EvidenceCell;
  newestFact: string | null;
  freshness: FreshnessBand | null;
  topContact: TopContact;
  kundliVersion: number | null;
  next: { label: string; href: string } | null;
  /** Docks, models and sites (decision 30, rule `dockSummary`). */
  dock: DockSummary;
  /** An open MQL (lead qualified). */
  mql: boolean;
};

const claimRow = z.object({
  id: z.uuid(),
  subject_account_id: z.uuid(),
  claim_type: z.string(),
  confidence: z.enum(CONFIDENCE_LABELS),
  confidence_override: z.enum(CONFIDENCE_LABELS).nullable(),
  value: z.unknown(),
});

/** Known date (stated, else seen) per claim, from `v_claim_dates` (chunks of 100). */
async function knownDates(supabase: Supabase, claimIds: string[]): Promise<Map<string, string | null>> {
  const out = new Map<string, string | null>();
  const chunks: string[][] = [];
  for (let i = 0; i < claimIds.length; i += 100) chunks.push(claimIds.slice(i, i + 100));
  const results = await Promise.all(chunks.map((c) => supabase.from("v_claim_dates").select("claim_id, known_date").in("claim_id", c)));
  for (const r of results) {
    if (r.error) throw new Error(`Could not load fact dates: ${r.error.message}`);
    for (const d of r.data ?? []) if (d.claim_id) out.set(d.claim_id, d.known_date);
  }
  return out;
}

const STATUS_RANK: Record<string, number> = { champion: 0, decision_maker: 1, drone_advocate: 2 };

/** One account's evidence: the best live dock fact, else the stage anchor (rule 9.3). */
function evidenceOf(claims: z.infer<typeof claimRow>[], anchorId: string | null): EvidenceCell {
  const docks = claims.filter((c) => c.claim_type === "dock_deployment");
  const pick = docks.length
    ? [...docks].sort((a, b) => CONF_RANK[b.confidence_override ?? b.confidence] - CONF_RANK[a.confidence_override ?? a.confidence])[0]
    : claims.find((c) => c.id === anchorId);
  if (!pick) return null;
  return { value: pick.confidence_override ?? pick.confidence, setByHand: pick.confidence_override !== null };
}

/**
 * The V7 columns that the profile view does not carry, for one page of rows:
 * Evidence, Freshness, Top contact, Kundli and the Next step (the fixed
 * `nextBestAction` mapping, owner decision 14: CODE, never marked AI).
 */
export async function accountRowExtras(rows: AccountListRow[]): Promise<Map<string, V7RowExtras>> {
  await requireUser();
  const out = new Map<string, V7RowExtras>();
  if (rows.length === 0) return out;
  const supabase = await createClient();
  const ids = rows.map((r) => r.id);
  // Facts and contacts paged (remediation plan Phase 6: `.limit(5000)` / `.limit(2000)` were cut at 1,000 rows).
  // S-local-95: the facts' known dates are read as soon as the facts arrive, alongside the other reads (were after all).
  const claimsRead = selectIn(ids, (chunk, from, to) => supabase.from("claim").select("id, subject_account_id, claim_type, confidence, confidence_override, value").in("subject_account_id", chunk).neq("status", "archived").order("id").range(from, to), { what: "the account columns' facts", cap: 100_000 }).then((rows) => z.array(claimRow).parse(rows));
  const [claims, contactRows, kundliRes, leadsRes, tendersRes, params, dates] = await Promise.all([
    claimsRead,
    selectIn(ids, (chunk, from, to) =>
      supabase
        .from("v_contact_list")
        .select("account_id, person_id, full_name, contact_status, email_state, is_former, title")
        .in("account_id", chunk)
        .eq("is_former", false)
        .or("contact_status.is.null,contact_status.neq.not_relevant")
        .order("account_id")
        .order("person_id")
        .range(from, to),
      { what: "the account columns' contacts", cap: 100_000 },
    ),
    supabase.from("kundli_doc").select("account_id, version").in("account_id", ids).limit(1000),
    supabase.from("lead").select("id, account_id, status, brief_id").in("account_id", ids).neq("status", "disqualified").limit(1000),
    supabase.from("v_tender_list").select("id, account_id, bid_stage, triage_status, word_sort").eq("lifecycle", "open").in("account_id", ids).limit(1000),
    loadFreshnessParams(),
    claimsRead.then((c) => knownDates(supabase, c.map((x) => x.id))),
  ]);
  for (const r of [kundliRes, leadsRes, tendersRes]) if (r.error) throw new Error(`Could not load the account columns: ${r.error.message}`);
  const contactsRes = { data: contactRows };
  const now = new Date();
  for (const row of rows) {
    const own = claims.filter((c) => c.subject_account_id === row.id);
    const newest = newestDate(own.map((c) => dates.get(c.id)));
    const contacts = (contactsRes.data ?? [])
      .filter((c) => c.account_id === row.id && c.person_id && c.full_name)
      .sort((a, b) => (STATUS_RANK[a.contact_status ?? ""] ?? 3) - (STATUS_RANK[b.contact_status ?? ""] ?? 3) || (a.full_name ?? "").localeCompare(b.full_name ?? ""));
    const top = contacts[0];
    const versions = (kundliRes.data ?? []).filter((k) => k.account_id === row.id).map((k) => k.version);
    const lead = (leadsRes.data ?? []).find((l) => l.account_id === row.id) ?? null;
    const undecidedRows = (tendersRes.data ?? []).filter(
      (t) => t.account_id === row.id && (!t.bid_stage || t.bid_stage === "undecided") && t.triage_status !== "dismissed" && t.word_sort !== "noise",
    );
    const undecided = undecidedRows.length;
    const missing: LeadMissingPart[] = [
      ...(row.djiDockProven ? [] : (["confirmed_dji_dock"] as const)),
      ...(contacts.some((c) => c.contact_status === "champion" || c.contact_status === "decision_maker") ? [] : (["approachable_champion"] as const)),
      ...(row.tier === 1 || row.tier === 2 ? [] : (["tier"] as const)),
    ];
    const next = nextBestAction({
      accountId: row.id,
      tier: row.tier,
      missing: lead ? [] : missing,
      openLeadId: lead?.id ?? null,
      openLeadHasBrief: Boolean(lead?.brief_id),
      undecidedTenders: undecided,
      undecidedTenderId: undecidedRows[0]?.id ?? null,
      pendingSuggestions: row.openAnswers,
      staleContactPersonId: null,
      unknownVendorDock: row.dockVendors.some((v) => v.vendor === "Unknown"),
    });
    out.set(row.id, {
      evidence: evidenceOf(own, row.anchorClaimId),
      newestFact: newest,
      freshness: freshnessBand(newest, now, params),
      topContact: top ? { personId: top.person_id as string, name: top.full_name as string, status: top.contact_status, emailState: top.email_state ?? "not_found", title: top.title ?? null } : null,
      kundliVersion: versions.length ? Math.max(...versions) : null,
      next: next ? { label: PRIORITY_WORDS.actions[next.kind], href: next.href } : null,
      mql: lead?.status === "qualified",
      dock: dockSummary(
        own
          .filter((c) => c.claim_type === "dock_deployment")
          .map((c) => ({ value: c.value, confidence: c.confidence_override ?? c.confidence, knownDate: dates.get(c.id) ?? null })),
        { agencyNames: [row.name, row.nativeName].filter((n): n is string => Boolean(n)) },
      ),
    });
  }
  return out;
}

/**
 * Docks, models and sites for a set of accounts (decision 30): the "Dock at account" cell on Leads, Contacts and
 * Signals, computed by the same rule as the Accounts list. Accounts with no dock fact are left out of the map.
 */
export async function getDockSummaries(accountIds: string[]): Promise<Map<string, DockSummary>> {
  await requireUser();
  const out = new Map<string, DockSummary>();
  const ids = [...new Set(accountIds)];
  if (ids.length === 0) return out;
  const supabase = await createClient();
  const rows = await selectIn(
    ids,
    (chunk, from, to) =>
      supabase
        .from("claim")
        .select("id, subject_account_id, claim_type, confidence, confidence_override, value")
        .in("subject_account_id", chunk)
        .eq("claim_type", "dock_deployment")
        .neq("status", "archived")
        .order("id")
        .range(from, to),
    { what: "the accounts' dock facts", cap: 20_000 },
  ).then((r) => z.array(claimRow).parse(r));
  const [dates, nameRows] = await Promise.all([
    knownDates(supabase, rows.map((c) => c.id)),
    selectIn(
      [...new Set(rows.map((c) => c.subject_account_id))],
      (chunk, from, to) => supabase.from("account").select("id, canonical_name, native_name").in("id", chunk).order("id").range(from, to),
      { what: "the accounts' names", cap: 20_000 },
    ),
  ]);
  const names = { data: nameRows };
  const byAccount = new Map<string, typeof rows>();
  for (const c of rows) byAccount.set(c.subject_account_id, [...(byAccount.get(c.subject_account_id) ?? []), c]);
  for (const [id, facts] of byAccount) {
    const n = (names.data ?? []).find((a) => a.id === id);
    out.set(
      id,
      dockSummary(
        facts.map((c) => ({ value: c.value, confidence: c.confidence_override ?? c.confidence, knownDate: dates.get(c.id) ?? null })),
        { agencyNames: [n?.canonical_name, n?.native_name].filter((x): x is string => Boolean(x)) },
      ),
    );
  }
  return out;
}

/**
 * The approachable contact per account (decision 30): the first Champion, else the first Decision maker, current
 * and not Not relevant. For the Leads table's "Champion or Decision maker" column.
 */
export async function getApproachableContacts(accountIds: string[]): Promise<Map<string, NonNullable<TopContact>>> {
  await requireUser();
  const out = new Map<string, NonNullable<TopContact>>();
  const ids = [...new Set(accountIds)];
  if (ids.length === 0) return out;
  const supabase = await createClient();
  const rows = await selectIn(
    ids,
    (chunk, from, to) =>
      supabase
        .from("v_contact_list")
        .select("account_id, person_id, full_name, contact_status, email_state, is_former, title")
        .in("account_id", chunk)
        .eq("is_former", false)
        .in("contact_status", ["champion", "decision_maker"])
        .order("account_id")
        .order("person_id")
        .range(from, to),
    { what: "the accounts' champions", cap: 20_000 },
  );
  const sorted = [...rows].sort(
    (a, b) => (STATUS_RANK[a.contact_status ?? ""] ?? 3) - (STATUS_RANK[b.contact_status ?? ""] ?? 3) || (a.full_name ?? "").localeCompare(b.full_name ?? ""),
  );
  for (const c of sorted)
    if (c.account_id && c.person_id && c.full_name && !out.has(c.account_id))
      out.set(c.account_id, { personId: c.person_id, name: c.full_name, status: c.contact_status, emailState: c.email_state ?? "not_found", title: c.title ?? null });
  return out;
}

/** Owners for the Owner filter and the Assign owner modal (active users). */
export async function ownerOptions(): Promise<Array<{ value: string; label: string }>> {
  const users = await listAppUsers();
  return users.filter((u) => u.active).map((u) => ({ value: u.id, label: u.display_name ?? u.email }));
}

/** Can this user start a Kundli run (approver or admin, as `researchAccountAction` checks)? */
export async function canGenerateKundli(): Promise<boolean> {
  const user = await requireUser();
  return user.tokenRole === "approver" || user.tokenRole === "admin";
}

// ---------------------------------------------------------------------------
// Account record
// ---------------------------------------------------------------------------

export type KundliDocRow = { id: string; version: number; createdAt: string; pages: number; markdown: string };

/** Every Kundli version of one account, newest first. */
export const getKundliDocs = cache(async (accountId: string): Promise<KundliDocRow[]> => {
  await requireUser();
  const supabase = await createClient();
  const { data, error } = await supabase.from("kundli_doc").select("id, version, created_at, source_item_ids, body_md").eq("account_id", accountId).order("version", { ascending: false }).limit(20);
  if (error) throw new Error(`Could not load the Kundli: ${error.message}`);
  return (data ?? []).map((k) => ({ id: k.id, version: k.version, createdAt: k.created_at, pages: k.source_item_ids.length, markdown: k.body_md }));
});

/** Accepted facts on the account created after `since` ("records changed since" the Kundli). */
export async function factsChangedSince(accountId: string, since: string): Promise<number> {
  const supabase = await createClient();
  const { count, error } = await supabase.from("claim").select("id", { count: "exact", head: true }).eq("subject_account_id", accountId).neq("status", "archived").gt("updated_at", since);
  if (error) throw new Error(`Could not count changed facts: ${error.message}`);
  return count ?? 0;
}

export type KundliStatus = {
  /** Accounts with a Kundli and no fact changed since its latest version. */
  ready: number;
  /** Accounts with facts changed since their latest Kundli, most changes first (≤ 5 shown). */
  changed: Array<{ accountId: string; name: string; records: number }>;
  changedTotal: number;
  /** Tier 1–2 accounts with a DJI dock proven and no Kundli. */
  missingTier12Dji: number;
};

/** Dashboard (V7-9): Kundli status within the scope country (RLS applies). */
export async function getKundliStatus(scopeCountry: string | null, segment: "dfr" | "ssp" | null = null): Promise<KundliStatus> {
  await requireUser();
  const supabase = await createClient();
  let docsQ = supabase.from("kundli_doc").select("account_id, created_at, account!inner(canonical_name, country_code, segment)").order("created_at", { ascending: false }).limit(1000);
  if (scopeCountry) docsQ = docsQ.eq("account.country_code", scopeCountry);
  // S-local-107: the Dashboard's DFR / SSP tab.
  if (segment) docsQ = docsQ.eq("account.segment", segment);
  let profQ = supabase.from("v_dfr_account_profile").select("account_id").in("tier", [1, 2]).eq("dji_dock_proven", true).limit(1000);
  if (scopeCountry) profQ = profQ.eq("country_code", scopeCountry);
  if (segment) profQ = profQ.eq("segment", segment);
  const [docs, prof] = await Promise.all([docsQ, profQ]);
  if (docs.error) throw new Error(`Could not load the Kundlis: ${docs.error.message}`);
  if (prof.error) throw new Error(`Could not load the Tier 1–2 accounts: ${prof.error.message}`);
  const latest = new Map<string, { at: string; name: string }>();
  for (const d of docs.data ?? []) if (!latest.has(d.account_id)) latest.set(d.account_id, { at: d.created_at, name: d.account?.canonical_name ?? "" });
  const missingTier12Dji = (prof.data ?? []).filter((p) => p.account_id && !latest.has(p.account_id)).length;
  if (latest.size === 0) return { ready: 0, changed: [], changedTotal: 0, missingTier12Dji };
  const ids = [...latest.keys()];
  const oldest = [...latest.values()].reduce((m, v) => (v.at < m ? v.at : m), [...latest.values()][0]?.at ?? "");
  const claims = await supabase.from("claim").select("subject_account_id, updated_at").in("subject_account_id", ids).neq("status", "archived").gt("updated_at", oldest).limit(1000);
  if (claims.error) throw new Error(`Could not count changed facts: ${claims.error.message}`);
  const changedBy = new Map<string, number>();
  for (const c of claims.data ?? []) {
    const k = c.subject_account_id ? latest.get(c.subject_account_id) : undefined;
    if (k && c.subject_account_id && c.updated_at > k.at) changedBy.set(c.subject_account_id, (changedBy.get(c.subject_account_id) ?? 0) + 1);
  }
  const changed = [...changedBy.entries()]
    .map(([accountId, records]) => ({ accountId, name: latest.get(accountId)?.name ?? "", records }))
    .sort((a, b) => b.records - a.records || a.name.localeCompare(b.name));
  return { ready: latest.size - changed.length, changed: changed.slice(0, 5), changedTotal: changed.length, missingTier12Dji };
}

export type TimelineEntryRow = {
  key: string;
  kind: string;
  origin: string;
  occurredAt: string;
  status: string | null;
  title: string | null;
  refId: string | null;
  sourceItemId: string | null;
  detail: unknown;
};

/** The account's rows in `v_account_timeline` (newest first, ≤ 200). */
export async function getTimelineRows(accountId: string): Promise<TimelineEntryRow[]> {
  await requireUser();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("v_account_timeline")
    .select("kind, origin, occurred_at, status, title, ref_id, source_item_id, detail")
    .eq("account_id", accountId)
    .order("occurred_at", { ascending: false })
    .limit(200);
  if (error) throw new Error(`Could not load the activity: ${error.message}`);
  return (data ?? []).map((r, i) => ({
    key: `${r.origin ?? ""}-${r.ref_id ?? r.source_item_id ?? i}-${i}`,
    kind: r.kind ?? "",
    origin: r.origin ?? "",
    occurredAt: r.occurred_at ?? "",
    status: r.status,
    title: r.title,
    refId: r.ref_id,
    sourceItemId: r.source_item_id,
    detail: r.detail,
  }));
}

export type SavedPageRow = { id: string; title: string | null; url: string; publisher: string | null; tier: string; captureKind: string; publishDate: string | null; savedAt: string; facts: number; capturedFrom?: string | null };

/**
 * Saved pages for one account: pages that prove its facts, plus pages whose
 * names were matched to it. Newest published first (the save date only when a
 * page states no publish date); `facts` = accepted facts on this account that
 * cite the page. `byKind` counts every page, grouped like the Source type column.
 */
export async function getAccountSources(accountId: string, offset: number, limit: number): Promise<{ rows: SavedPageRow[]; total: number; byKind: Record<string, number> }> {
  await requireUser();
  const supabase = await createClient();
  const [claimsRes, mentionsRes, crmRes] = await Promise.all([
    supabase.from("claim").select("id, claim_evidence(source_item_id)").eq("subject_account_id", accountId).neq("status", "archived").limit(1000),
    selectAll((from, to) => supabase.from("mention").select("source_item_id").eq("resolved_account_id", accountId).not("source_item_id", "is", null).order("id").range(from, to), { what: "the matched names", cap: 50_000 }).then((data) => ({ data })),
    // S-local-82: FlytForce calls and notes saved for this account (the account its CRM company is linked to).
    supabase.from("crm_record_item").select("source_item_id").eq("account_id", accountId).order("recorded_at", { ascending: false }).limit(1000),
  ]);
  if (claimsRes.error) throw new Error(`Could not load the facts' pages: ${claimsRes.error.message}`);
  // mentionsRes: selectAll throws on its own error ("Could not load the matched names: …").
  if (crmRes.error) throw new Error(`Could not load the CRM calls and notes: ${crmRes.error.message}`);
  const facts = new Map<string, Set<string>>();
  for (const c of claimsRes.data ?? []) for (const e of c.claim_evidence ?? []) facts.set(e.source_item_id, (facts.get(e.source_item_id) ?? new Set()).add(c.id));
  const ids = [...new Set([...facts.keys(), ...(mentionsRes.data ?? []).flatMap((m) => (m.source_item_id ? [m.source_item_id] : [])), ...(crmRes.data ?? []).map((c) => c.source_item_id)])];
  if (ids.length === 0) return { rows: [], total: 0, byKind: {} };
  // S-local-95: 150 pages a request, four chunks at a time (was one after another). One row per id.
  const pageRows = await inChunks(ids, async (part) => {
    const { data, error } = await supabase.from("source_item").select("id, title, url, publisher, tier, capture_kind, captured_from, publish_date, fetched_at").in("id", part);
    if (error) throw new Error(`Could not load saved pages: ${error.message}`);
    return data ?? [];
  });
  const items: SavedPageRow[] = pageRows.map((s) => ({ id: s.id, title: s.title, url: s.url, publisher: s.publisher, tier: s.tier, captureKind: s.capture_kind, publishDate: s.publish_date, savedAt: s.fetched_at, facts: facts.get(s.id)?.size ?? 0, capturedFrom: s.captured_from }));
  const sortKey = (r: SavedPageRow) => r.publishDate ?? r.savedAt.slice(0, 10);
  items.sort((a, b) => sortKey(b).localeCompare(sortKey(a)) || b.savedAt.localeCompare(a.savedAt));
  const rows = items.slice(offset, offset + limit);
  const byKind: Record<string, number> = {};
  for (const r of items) {
    const k = r.captureKind === "web" || !r.captureKind ? r.tier : r.captureKind;
    byKind[k] = (byKind[k] ?? 0) + 1;
  }
  return { rows, total: items.length, byKind };
}

/** "Researched with": enabled saved searches for the country, this account's own, and the Europe-wide ones. */
export async function getResearchFeeds(accountId: string, countryCode: string | null): Promise<{ country: number; own: number; europe: number }> {
  await requireUser();
  const supabase = await createClient();
  const head = () => supabase.from("feed").select("id", { count: "exact", head: true }).eq("enabled", true);
  const [country, own, europe] = await Promise.all([
    countryCode ? head().eq("country", countryCode) : Promise.resolve({ count: 0, error: null }),
    head().eq("account_id", accountId),
    head().is("country", null),
  ]);
  for (const r of [country, own, europe]) if (r.error) throw new Error(`Could not count research sources: ${r.error.message}`);
  return { country: country.count ?? 0, own: own.count ?? 0, europe: europe.count ?? 0 };
}

export type HistoryRow = { id: string; at: string; table: string; field: string | null; from: string; to: string; reason: string | null; by: string | null; source: string; sourceItemId: string | null };

/** A jsonb audit value in screen words (`historyValue`, remediation plan Phase 5 item 6); user ids become names. */
const plainValue = historyValue;

/**
 * `audit_log` for the account, its facts and its contacts (RLS: approver and
 * admin read it; a member gets no rows and `canRead: false`).
 */
export async function getAccountHistory(accountId: string): Promise<{ rows: HistoryRow[]; canRead: boolean }> {
  const user = await requireUser();
  const canRead = user.tokenRole === "approver" || user.tokenRole === "admin";
  if (!canRead) return { rows: [], canRead };
  const supabase = await createClient();
  const [claimsRes, champsRes] = await Promise.all([
    supabase.from("claim").select("id").eq("subject_account_id", accountId).limit(1000),
    supabase.from("champion").select("id").eq("agency_account_id", accountId).limit(500),
  ]);
  // A failed read would leave the facts' and contacts' changes out without a word: show an error instead.
  if (claimsRes.error) throw new Error(`Could not load the history: ${claimsRes.error.message}`);
  if (champsRes.error) throw new Error(`Could not load the history: ${champsRes.error.message}`);
  const ids = [accountId, ...claimsRes.data.map((c) => c.id), ...champsRes.data.map((c) => c.id)].slice(0, 300);
  const { data, error } = await supabase
    .from("audit_log")
    .select("id, at, entity_table, field, old_value, new_value, reason, actor_user_id, actor_source, source_item_id")
    // entity_table first so the (entity_table, entity_id, at) index is used.
    .in("entity_table", ["account", "account_dfr_profile", "claim", "champion"])
    .in("entity_id", ids)
    .order("at", { ascending: false })
    .limit(200);
  if (error) throw new Error(`Could not load the history: ${error.message}`);
  let users: Awaited<ReturnType<typeof listAppUsers>> = [];
  try {
    users = await listAppUsers();
  } catch (err) {
    unstable_rethrow(err);
    console.error("accounts: could not load user names for history", err);
  }
  const names = new Map(users.map((u) => [u.id, u.display_name ?? u.email]));
  return {
    canRead,
    rows: (data ?? []).map((r) => ({
      id: r.id,
      at: r.at,
      table: r.entity_table,
      field: r.field,
      from: plainValue(r.old_value, names),
      to: plainValue(r.new_value, names),
      reason: r.reason,
      by: r.actor_user_id ? (names.get(r.actor_user_id) ?? "A person") : null,
      source: r.actor_source,
      sourceItemId: r.source_item_id,
    })),
  };
}

/* ---------------- V9 account record (boards V9_Acc*, 18 Nov 2026) ---------------- */

export type AccountLeadLine = { status: string; qualifiedAt: string; automatic: boolean } | null;

/** The account's open lead for the Details card: MQL, when, and whether the Auto-accept job qualified it (`accept_batch_id`). */
export const getAccountLeadLine = cache(async (accountId: string): Promise<AccountLeadLine> => {
  await requireUser();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("lead")
    .select("status, qualified_at, accept_batch_id")
    .eq("account_id", accountId)
    .neq("status", "disqualified")
    .order("qualified_at", { ascending: false })
    .limit(1);
  if (error) throw new Error(`Could not load the lead: ${error.message}`);
  const l = data?.[0];
  return l ? { status: l.status, qualifiedAt: l.qualified_at, automatic: l.accept_batch_id !== null } : null;
});

/**
 * Town and region names known for a country: the `region` of its accounts. The org chart
 * (champions rule org-units) looks for these in contact titles. No separate town list exists.
 */
export const getCountryPlaces = cache(async (countryCode: string | null): Promise<string[]> => {
  if (!countryCode) return [];
  await requireUser();
  const supabase = await createClient();
  const data = await selectAll((from, to) => supabase.from("account").select("region").eq("country_code", countryCode).is("merged_into_id", null).not("region", "is", null).order("id").range(from, to), { what: "the country's places", cap: 50_000 });
  return [...new Set(data.flatMap((r) => (r.region ? [r.region] : [])))];
});
