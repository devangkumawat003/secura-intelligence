import "server-only";
import type { Segment } from "@/shared/segment";
import { cache } from "react";
import { z } from "zod";
import { CLAIM_TYPES, DFR_STAGES, factSentence } from "@/modules/claims";
import { hiddenCrmSystems, listHiddenCrmAccountIds } from "@/modules/crm/server";
import { leadsWithBrief, missingOf, readLeadStandings } from "@/modules/leads/server";
import { selectAll } from "@/shared/paging";
import { getSignalSummaries } from "@/modules/extraction/server";
import { requireUser } from "@/shared/auth/session";
import { loadRuleParams } from "@/shared/rule-params";
import { createClient } from "@/shared/supabase/server";
import { EVIDENCE_WORD, type EvidenceValue } from "@/shared/kit";
import { PRIORITY_WORDS, V7_SIGNAL_WORDS as W } from "@/shared/ui/words";
import { nextBestAction } from "../rules/next-action";
import {
  capPriority,
  DEFAULT_SIGNAL_PRIORITY_PARAMS,
  SIGNAL_TYPES,
  type SignalPriorityParams,
  type SignalPriorityRule,
  type SignalType,
} from "../rules/signal-priority";

/**
 * Signals (S-local-35, rule 9.15): reads `v_signal` (RLS applies), the AI line
 * from `signal_summary`, and the account standing for the next best action.
 * Nothing here writes.
 */
type Supabase = Awaited<ReturnType<typeof createClient>>;

const WINDOW_MONTHS = 15;

const signalRow = z.object({
  signal_key: z.string(),
  signal_type: z.enum(SIGNAL_TYPES),
  occurred_at: z.string().nullable(),
  account_id: z.uuid().nullable(),
  account_name: z.string().nullable(),
  party_name: z.string().nullable(),
  country_code: z.string().nullable(),
  agency_type: z.string().nullable(),
  reviewed: z.boolean(),
  source_kind: z.string().nullable(),
  claim_id: z.uuid().nullable(),
  register_record_id: z.uuid().nullable(),
  source_item_id: z.uuid().nullable(),
  quote: z.string().nullable(),
  bid_id: z.uuid().nullable(),
  bid_stage: z.string().nullable(),
  title: z.string().nullable(),
  detail: z.record(z.string(), z.unknown()).nullable().catch(null),
  priority_rule: z.string().nullable(),
  priority: z.boolean(),
});
type SignalRow = z.infer<typeof signalRow>;
const COLUMNS =
  "signal_key, signal_type, occurred_at, account_id, account_name, party_name, country_code, agency_type, reviewed, source_kind, claim_id, register_record_id, source_item_id, quote, bid_id, bid_stage, title, detail, priority_rule, priority";

export type SignalListItem = {
  key: string;
  type: SignalType;
  typeLabel: string;
  occurredAt: string | null;
  accountId: string | null;
  accountLabel: string;
  matched: boolean;
  countryCode: string | null;
  agencyType: string | null;
  reviewed: boolean;
  what: string;
  evidence: string;
  priority: boolean;
  priorityRule: SignalPriorityRule | null;
  hasBid: boolean;
};

export type SignalFilters = {
  view: string;
  type: string;
  country: string;
  agencyType: string;
  review: string;
  account: string;
  q: string;
  /** S-local-107: dfr | ssp, null = All (owner, 20 Nov 2026). */
  segment?: Segment | null;
};

const str = (v: unknown): string | null => (typeof v === "string" && v.trim() ? v : null);
const num = (v: unknown): number | null => (typeof v === "number" && Number.isFinite(v) ? v : null);

/** Rule 9.15 params, read once per request (React cache). */
const loadParams = cache(async (): Promise<SignalPriorityParams> => {
  const supabase = await createClient();
  const schema = z.object({ recentDays: z.number().int().positive(), tenderDays: z.number().int().positive(), waiverDays: z.number().int().positive(), cap: z.number().int().positive() });
  return (await loadRuleParams(supabase, "signal_priority", schema, { defaults: DEFAULT_SIGNAL_PRIORITY_PARAMS })).params;
});

function whatChanged(r: SignalRow): string {
  const d = r.detail ?? {};
  switch (r.source_kind) {
    case "tender_notice": {
      const t = r.title ?? "";
      const life = str(d.lifecycle);
      return life === "open" ? W.tenderOpened(t) : life === "awarded" ? W.tenderAwarded(t) : life === "early" ? W.tenderPlanned(t) : t;
    }
    case "waiver_record":
      return W.waiverIssued(r.title ?? "");
    case "account_change": {
      const from = str(d.stageFrom);
      const to = str(d.stageTo);
      return W.stageMoved(from ? (W.stages[from] ?? from) : null, to ? (W.stages[to] ?? to) : null);
    }
    case "employment": {
      const name = str(d.personName) ?? "";
      const status = W.contactStatus[str(d.contactStatus) ?? ""] ?? "";
      return str(d.movement) === "joined" ? W.contactJoined(name, status) : W.contactLeft(name, status);
    }
    default:
      break;
  }
  if (r.signal_type === "event") return W.attends(r.title ?? "");
  if (r.signal_type === "expansion") {
    const step = str(d.expansionStage);
    const dock = str(d.dockStage);
    return W.expansionLine(step ? (W.stages[step] ?? step) : "", dock ? (W.stages[dock] ?? dock) : null);
  }
  const type = z.enum(CLAIM_TYPES).safeParse(str(d.claimType));
  if (type.success) {
    const stage = z.enum(DFR_STAGES).safeParse(str(d.stage));
    const value = z.record(z.string(), z.unknown()).catch({}).parse(d.value ?? {});
    return factSentence({ claimType: type.data, accountName: r.account_name, personName: null, value, stage: stage.success ? stage.data : null, eventDate: null, datePrecision: null });
  }
  return r.title ?? W.types[r.signal_type];
}

function evidenceLine(r: SignalRow): string {
  const d = r.detail ?? {};
  if (r.source_kind === "tender_notice" || r.source_kind === "waiver_record") return W.officialRecord(str(d.register));
  if (r.claim_id) {
    const conf = str(d.confidence) as EvidenceValue | null;
    const word = conf && conf in EVIDENCE_WORD ? EVIDENCE_WORD[conf] : "";
    const n = num(d.sources) ?? 0;
    return [word, W.sources(n)].filter(Boolean).join(", ");
  }
  if (r.source_kind === "employment") return W.contactRecord;
  if (r.signal_type === "event") return W.eventRecord;
  return W.accountRecord;
}

function toItem(r: SignalRow): SignalListItem {
  return {
    key: r.signal_key,
    type: r.signal_type,
    typeLabel: W.types[r.signal_type],
    occurredAt: r.occurred_at,
    accountId: r.account_id,
    accountLabel: r.account_name ?? `${r.party_name ?? ""} ${W.notMatched}`.trim(),
    matched: r.account_id !== null,
    countryCode: r.country_code,
    agencyType: r.agency_type,
    reviewed: r.reviewed,
    what: whatChanged(r),
    evidence: evidenceLine(r),
    priority: r.priority,
    priorityRule: (r.priority_rule as SignalPriorityRule | null) ?? null,
    hasBid: r.bid_id !== null,
  };
}

/**
 * Signals in the window (every page, ≤ 1,000 rows a request), newest first, scoped to a country.
 * `priorityOnly` reads just the Priority rows: enough for rule 9.15's cap (capPriority looks at
 * Priority rows only), so the Dashboard does not page through the whole window.
 */
const loadRows = cache(async (scopeCountry: string | null, priorityOnly: boolean, segment: Segment | null = null): Promise<SignalRow[]> => {
  const supabase = await createClient();
  const since = new Date();
  since.setUTCMonth(since.getUTCMonth() - WINDOW_MONTHS);
  const until = new Date(Date.now() + 86_400_000).toISOString();
  // Every page of the window (before: a silent stop at 20,000 rows); selectAll fails loudly past its cap.
  // S-local-95: the hidden-CRM ids are read at the same time (before: only after every signal page).
  const [raw, hiddenIds] = await Promise.all([
    selectAll(
      (from, to) => {
        let q = supabase.from("v_signal").select(COLUMNS).gte("occurred_at", since.toISOString()).lte("occurred_at", until);
        if (scopeCountry) q = q.eq("country_code", scopeCountry);
        if (segment) q = q.eq("segment", segment);
        if (priorityOnly) q = q.eq("priority", true);
        return q.order("occurred_at", { ascending: false }).order("signal_key").range(from, to);
      },
      // The whole window spans several pages (~2,000–3,000 rows): read the first four at once. Priority rows fit in one.
      { what: "signals", cap: 200_000, large: !priorityOnly },
    ),
    listHiddenCrmAccountIds(),
  ]);
  const out = z.array(signalRow).parse(raw);
  // S-local-15 (QA 11 Nov 2026): agencies in a CRM hidden by default (FlytForce) are left out here too,
  // as on the Accounts list; before, they stayed on Signals and the Dashboard.
  const hidden = new Set(hiddenIds);
  return hidden.size ? out.filter((r) => !r.account_id || !hidden.has(r.account_id)) : out;
});

const loadSignals = (scopeCountry: string | null, segment: Segment | null = null) => loadRows(scopeCountry, false, segment);

const VIEW_TYPE_KEYS = ["money", "new_dock", "competitor", "waiver", "check_needed"] as const;
type ViewTypeKey = (typeof VIEW_TYPE_KEYS)[number];
const isViewType = (v: string): v is ViewTypeKey => (VIEW_TYPE_KEYS as readonly string[]).includes(v);

export type SignalsPage = {
  rows: SignalListItem[];
  total: number;
  windowTotal: number;
  counts: Record<"all" | "priority" | "bids" | ViewTypeKey, number>;
  rollUp: Array<{ type: SignalType; typeLabel: string; countryCode: string | null; count: number }>;
  options: { countries: string[]; agencyTypes: string[]; accounts: Array<{ id: string; name: string }> };
  params: SignalPriorityParams;
};

function applyFilters(items: SignalListItem[], f: SignalFilters): SignalListItem[] {
  const q = f.q.toLowerCase();
  return items.filter(
    (i) =>
      (!f.type || i.type === f.type) &&
      (!f.country || i.countryCode === f.country) &&
      (!f.agencyType || i.agencyType === f.agencyType) &&
      (!f.review || (f.review === "pending_review" ? !i.reviewed : i.reviewed)) &&
      (!f.account || i.accountId === f.account) &&
      (!q || i.accountLabel.toLowerCase().includes(q) || i.what.toLowerCase().includes(q)),
  );
}

/** The Signals list: quick-view counts, filters, the page of rows and the Priority cap (rule 9.15). */
export async function getSignalsPage(f: SignalFilters, scopeCountry: string | null, offset: number, pageSize: number): Promise<SignalsPage> {
  await requireUser();
  const [rows, params] = await Promise.all([loadSignals(scopeCountry, f.segment ?? null), loadParams()]);
  const all = rows.map(toItem);
  // Rule 9.15: at most `cap` Priority signals show per person (the newest); the rest roll up.
  const { shown, rest } = capPriority(all, params.cap);
  const shownKeys = new Set(shown.map((s) => s.key));
  for (const i of all) if (i.priority && !shownKeys.has(i.key)) i.priority = false;

  const filtered = applyFilters(all, f);
  const counts = {
    all: filtered.length,
    priority: filtered.filter((i) => i.priority).length,
    bids: filtered.filter((i) => i.hasBid).length,
    money: 0,
    new_dock: 0,
    competitor: 0,
    waiver: 0,
    check_needed: 0,
  };
  for (const i of filtered) if (isViewType(i.type)) counts[i.type] += 1;

  let viewRows = filtered;
  if (f.view === "priority") viewRows = filtered.filter((i) => i.priority);
  else if (f.view === "bids") viewRows = filtered.filter((i) => i.hasBid);
  else if (isViewType(f.view)) viewRows = filtered.filter((i) => i.type === f.view);

  const accounts = new Map<string, string>();
  for (const i of all) if (i.accountId && !accounts.has(i.accountId)) accounts.set(i.accountId, i.accountLabel);
  return {
    rows: viewRows.slice(offset, offset + pageSize),
    total: viewRows.length,
    windowTotal: all.length,
    counts,
    rollUp: f.view === "priority" ? rest.map((r) => ({ ...r, typeLabel: W.types[r.type] })) : [],
    options: {
      countries: [...new Set(all.map((i) => i.countryCode).filter((c): c is string => !!c))].sort(),
      agencyTypes: [...new Set(all.map((i) => i.agencyType).filter((c): c is string => !!c))].sort(),
      accounts: [...accounts.entries()].map(([id, name]) => ({ id, name })).sort((a, b) => a.name.localeCompare(b.name)),
    },
    params,
  };
}

/** Export: the filtered list as CSV (same filters as the page, every row). */
export async function signalsCsv(f: SignalFilters, scopeCountry: string | null): Promise<string> {
  const page = await getSignalsPage(f, scopeCountry, 0, 100_000);
  const esc = (v: string | null | undefined) => {
    const s = v ?? "";
    return /[",\n]/.test(s) ? `"${s.replace(/"/g, '""')}"` : s;
  };
  const head = [W.columns.date, W.columns.type, W.columns.account, W.filters.country, W.filters.agencyType, W.columns.what, W.columns.evidence, W.filters.reviewState, W.priority];
  const lines = page.rows.map((r) =>
    [r.occurredAt?.slice(0, 10) ?? "", r.typeLabel, r.accountLabel, r.countryCode ?? "", r.agencyType ?? "", r.what, r.evidence, r.reviewed ? W.reviewStates.reviewed : W.reviewStates.pending_review, r.priority ? W.priority : ""]
      .map(esc)
      .join(","),
  );
  return [head.join(","), ...lines].join("\n");
}

export type SignalDetail = SignalListItem & {
  quote: string | null;
  /** English of the quote when the reader or a person stored one (claim_evidence.quote_translation). */
  quoteEnglish: string | null;
  /** Where a person reviews this record (tender or waiver lists); null for accepted facts. */
  reviewHref: string | null;
  sourceItemId: string | null;
  claimId: string | null;
  registerRecordId: string | null;
  bidId: string | null;
  bidStage: string | null;
  partyName: string | null;
  detail: Record<string, unknown>;
  summary: string | null;
  ruleLine: string;
  fullRecordHref: string;
  next: { label: string; href: string } | null;
};

function fullRecordHref(r: SignalRow): string {
  const d = r.detail ?? {};
  if (r.claim_id) return `/claims/${r.claim_id}`;
  if (r.source_kind === "tender_notice") return r.source_item_id ? `/pages/${r.source_item_id}` : "/tenders";
  if (r.source_kind === "waiver_record") return r.source_item_id ? `/pages/${r.source_item_id}` : "/waivers";
  if (r.source_kind === "employment" && str(d.personId)) return `/contacts/${str(d.personId)}`;
  if (r.signal_type === "event" && str(d.editionId)) return `/events/${str(d.editionId)}`;
  return r.account_id ? `/accounts/${r.account_id}` : "/signals";
}

/** One signal for the drawer (`?signal=<key>`), with the AI line and the next best action. */
export async function getSignal(key: string, scopeCountry: string | null): Promise<SignalDetail | null> {
  await requireUser();
  const supabase = await createClient();
  const [params, rows] = await Promise.all([loadParams(), loadSignals(scopeCountry)]);
  // The list's rows are already loaded (React cache); read the view again only for an older signal.
  let r = rows.find((x) => x.signal_key === key) ?? null;
  if (!r) {
    const { data, error } = await supabase.from("v_signal").select(COLUMNS).eq("signal_key", key).limit(1).maybeSingle();
    if (error) throw new Error(`Signal could not be loaded: ${error.message}`);
    if (!data) return null;
    r = signalRow.parse(data);
  }
  // Same cap as the list: only the newest `cap` Priority rows show as Priority.
  const shown = new Set(capPriority(rows.map(toItem), params.cap).shown.map((x) => x.key));
  const [detail] = await buildDetails(supabase, [r], shown);
  return detail ?? null;
}

/**
 * Dashboard (V7-9): the reviewed Priority signals after the rule 9.15 cap, newest first, with the
 * AI line and next best action for the first `limit`. Reads only Priority rows and batches every
 * per-signal read (before: the whole window, then ~6 queries per row).
 */
export async function getPrioritySignals(scopeCountry: string | null, limit: number, segment: Segment | null = null): Promise<{ total: number; rows: SignalDetail[] }> {
  await requireUser();
  const supabase = await createClient();
  const [params, rows] = await Promise.all([loadParams(), loadRows(scopeCountry, true, segment)]);
  const { shown } = capPriority(rows.map(toItem), params.cap);
  const shownKeys = new Set(shown.map((x) => x.key));
  const reviewed = rows.filter((r) => r.reviewed && shownKeys.has(r.signal_key));
  return { total: reviewed.length, rows: await buildDetails(supabase, reviewed.slice(0, limit), shownKeys) };
}

async function buildDetails(supabase: Supabase, rows: SignalRow[], priorityShown: Set<string>): Promise<SignalDetail[]> {
  if (rows.length === 0) return [];
  const accountIds = [...new Set(rows.map((r) => r.account_id).filter((id): id is string => !!id))];
  const withQuote = rows.filter((r) => r.claim_id && r.quote);
  const [summaries, next, translations] = await Promise.all([
    // V7-10: the AI "why it matters" line (absent when AI is off or a cited fact is gone).
    getSignalSummaries(rows.map((r) => r.signal_key)),
    nextForMany(supabase, accountIds),
    withQuote.length
      ? supabase
          .from("claim_evidence")
          .select("claim_id, quote, quote_translation")
          .in("claim_id", [...new Set(withQuote.map((r) => r.claim_id as string))])
          .not("quote_translation", "is", null)
          .limit(1000)
      : Promise.resolve({ data: [] as Array<{ claim_id: string; quote: string; quote_translation: string | null }> }),
  ]);
  const english = new Map<string, string>();
  for (const t of translations.data ?? []) if (t.quote_translation && !english.has(`${t.claim_id}|${t.quote}`)) english.set(`${t.claim_id}|${t.quote}`, t.quote_translation);

  return rows.map((r) => {
    const item = toItem(r);
    if (item.priority && !priorityShown.has(item.key)) item.priority = false;
    const rule = item.priority && item.priorityRule ? W.ruleFired(W.priorityRules[item.priorityRule]) : W.setByRule(item.typeLabel);
    const reviewHref =
      r.source_kind === "tender_notice"
        ? `/tenders?q=${encodeURIComponent(str(r.detail?.reference) ?? r.title ?? "")}`
        : r.source_kind === "waiver_record"
          ? "/waivers"
          : null;
    return {
      ...item,
      quote: r.quote,
      quoteEnglish: r.claim_id && r.quote ? (english.get(`${r.claim_id}|${r.quote}`) ?? null) : null,
      reviewHref,
      sourceItemId: r.source_item_id,
      claimId: r.claim_id,
      registerRecordId: r.register_record_id,
      bidId: r.bid_id,
      bidStage: r.bid_stage,
      partyName: r.party_name,
      detail: r.detail ?? {},
      summary: summaries.get(r.signal_key) ?? null,
      ruleLine: rule,
      fullRecordHref: fullRecordHref(r),
      next: r.account_id ? (next.get(r.account_id) ?? null) : { label: W.matchReview, href: "/review?tab=match" },
    };
  });
}

/**
 * Next best action for several accounts: one query per source for all of them, not per account. The 9.12 parts
 * come from v_lead_standing (S-local-77), the same as the Leads list and Priority accounts.
 */
async function nextForMany(supabase: Supabase, accountIds: string[]): Promise<Map<string, { label: string; href: string } | null>> {
  const out = new Map<string, { label: string; href: string } | null>();
  if (accountIds.length === 0) return out;
  const ids = [...new Set(accountIds)];
  const chunks = Array.from({ length: Math.ceil(ids.length / 150) }, (_, i) => ids.slice(i * 150, i * 150 + 150));
  const each = async <T,>(read: (part: string[]) => Promise<T[]>) => (await Promise.all(chunks.map(read))).flat();
  const [prof, standings, tenders, stale, unknownDock] = await Promise.all([
    each((part) => selectAll((from, to) => supabase.from("v_dfr_account_profile").select("account_id, tier, open_answers").in("account_id", part).order("account_id").range(from, to), { what: "accounts" })),
    readLeadStandings(supabase, ids),
    each((part) => selectAll((from, to) => supabase.from("v_tender_list").select("id, account_id").in("account_id", part).eq("lifecycle", "open").or("bid_stage.is.null,bid_stage.eq.undecided").neq("word_sort", "noise").order("id").range(from, to), { what: "open tenders" })),
    each((part) => selectAll((from, to) => supabase.from("v_stale_records").select("account_id, person_id").in("account_id", part).eq("kind", "contact_role").order("account_id").order("person_id").range(from, to), { what: "stale records" })),
    each((part) => selectAll((from, to) => supabase.from("claim").select("id, subject_account_id").in("subject_account_id", part).eq("claim_type", "dock_deployment").neq("status", "archived").ilike("value->>vendor", "Unknown").order("id").range(from, to), { what: "docks of unknown vendor" })),
  ]);
  const withBrief = await leadsWithBrief(supabase, [...standings.values()].flatMap((s) => (s.openLeadId ? [s.openLeadId] : [])));
  const profiles = new Map(prof.map((p) => [p.account_id as string, p]));
  const tenderCount = new Map<string, number>();
  for (const t of tenders) if (t.account_id) tenderCount.set(t.account_id, (tenderCount.get(t.account_id) ?? 0) + 1);
  const staleBy = new Map<string, string>();
  for (const x of stale) if (x.account_id && x.person_id && !staleBy.has(x.account_id)) staleBy.set(x.account_id, x.person_id);
  const unknown = new Set(unknownDock.map((c) => c.subject_account_id));

  for (const accountId of ids) {
    const p = profiles.get(accountId);
    const st = standings.get(accountId);
    const leadId = st?.openLeadId ?? null;
    const next = nextBestAction({
      accountId,
      tier: st?.tier ?? p?.tier ?? null,
      missing: leadId ? [] : missingOf(standings, accountId),
      openLeadId: leadId,
      openLeadHasBrief: leadId ? withBrief.has(leadId) : false,
      undecidedTenders: tenderCount.get(accountId) ?? 0,
      pendingSuggestions: p?.open_answers ?? 0,
      staleContactPersonId: staleBy.get(accountId) ?? null,
      unknownVendorDock: unknown.has(accountId),
    });
    out.set(accountId, next ? { label: PRIORITY_WORDS.actions[next.kind], href: next.href } : null);
  }
  return out;
}

/** Account › History: the changes of derived values (S-local-35), newest first. */
export type AccountChangeRow = { id: string; field: "tier" | "stage" | "dock_evidence" | "priority"; fromValue: string | null; toValue: string | null; source: "job" | "ui"; actorUserId: string | null; at: string };

export async function listAccountChanges(accountId: string, limit = 100): Promise<AccountChangeRow[]> {
  await requireUser();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("account_change")
    .select("id, field, from_value, to_value, source, actor_user_id, at")
    .eq("account_id", accountId)
    .order("at", { ascending: false })
    .limit(Math.min(Math.max(1, limit), 1000));
  if (error) throw new Error(`History could not be loaded: ${error.message}`);
  const row = z.object({
    id: z.uuid(),
    field: z.enum(["tier", "stage", "dock_evidence", "priority"]),
    from_value: z.string().nullable(),
    to_value: z.string().nullable(),
    source: z.enum(["job", "ui"]),
    actor_user_id: z.uuid().nullable(),
    at: z.string(),
  });
  return z.array(row).parse(data ?? []).map((r) => ({ id: r.id, field: r.field, fromValue: r.from_value, toValue: r.to_value, source: r.source, actorUserId: r.actor_user_id, at: r.at }));
}

/**
 * Reviewed signals per week (Monday start, UTC), oldest first, for the Dashboard chart.
 * Uses the same cached window as the Signals list; Pending review rows never count.
 */
export async function getSignalsByWeek(scopeCountry: string | null, weeks = 12, segment: Segment | null = null): Promise<Array<{ weekStart: string; count: number }>> {
  await requireUser();
  const monday = (d: Date) => {
    const x = new Date(Date.UTC(d.getUTCFullYear(), d.getUTCMonth(), d.getUTCDate()));
    x.setUTCDate(x.getUTCDate() - ((x.getUTCDay() + 6) % 7));
    return x;
  };
  const first = monday(new Date());
  first.setUTCDate(first.getUTCDate() - 7 * (weeks - 1));
  const buckets = Array.from({ length: weeks }, (_, i) => {
    const d = new Date(first);
    d.setUTCDate(d.getUTCDate() + 7 * i);
    return { weekStart: d.toISOString().slice(0, 10), count: 0 };
  });
  // S-local-95: reviewed signals per UTC day from signals_by_day() (same window end and hidden-CRM rule as the list),
  // instead of every signal of the 15-month window. The weeks are still bucketed here.
  const supabase = await createClient();
  const { data, error } = await supabase.rpc("signals_by_day", { p_country: scopeCountry ?? undefined, p_since: first.toISOString(), p_hidden_crm: await hiddenCrmSystems(), p_segment: segment ?? undefined });
  if (error) throw new Error(`Could not count signals per week: ${error.message}`);
  for (const r of z.array(z.object({ day: z.string(), n: z.coerce.number().int().min(0) })).parse(data ?? [])) {
    const i = Math.floor((monday(new Date(`${r.day}T00:00:00Z`)).getTime() - first.getTime()) / (7 * 86_400_000));
    const b = buckets[i];
    if (b) b.count += r.n;
  }
  return buckets;
}
