import "server-only";
import { z } from "zod";
import { CRM_SYSTEMS } from "@/modules/crm";
import { requireUser } from "@/shared/auth/session";
import { createClient } from "@/shared/supabase/server";
import { tenderInsights } from "../rules/insights";
import { groupNotices } from "../rules/group";
import { daysLeft, laneOf } from "../rules/lane";
import { DOCK_VENDORS, TENDER_LANES, TENDER_LIFECYCLES } from "../rules/vocab";
import { TECH_FILTERS, TENDER_VIEWS, type OtherTenderFind, type TenderFilters, type TenderRow, type TenderView, type TendersPage } from "./types";

// Reads for the Tenders page (P9c, owner decision 13). Register rows come
// from v_tender_list (code-parsed register fields, the buyer's account only
// when a person matched the name, the bid). Tenders found on other pages
// come from research_answer (AI / import / manual suggestions and approvals).

/** Drone tenders are a few hundred a year; the board loads them all, up to this many. */
const MAX_ROWS = 1000;

const countryName = (code: string | null) => {
  if (!code) return null;
  try {
    return new Intl.DisplayNames(["en"], { type: "region" }).of(code) ?? code;
  } catch {
    return code;
  }
};

const dockWord = z.object({ vendor: z.enum(DOCK_VENDORS), words: z.string() });
const listRow = z.object({
  id: z.uuid(),
  source_item_id: z.uuid(),
  register: z.string(),
  reference: z.string().nullable(),
  title: z.string().nullable(),
  buyer_name: z.string(),
  country: z.string().nullable(),
  lifecycle: z.enum(TENDER_LIFECYCLES).nullable(),
  published_on: z.string().nullable(),
  deadline_at: z.string().nullable(),
  awarded_on: z.string().nullable(),
  contract_end: z.string().nullable(),
  amount: z.union([z.number(), z.string()]).nullable().transform((v) => (v === null ? null : Number(v))),
  currency: z.string().nullable(),
  cpv_codes: z.array(z.string()),
  supplier_names: z.array(z.string()),
  dock_words: z.array(dockWord).catch([]),
  parsed_by: z.enum(["code", "ai_suggestion"]),
  first_seen_at: z.string(),
  url: z.string(),
  name_status: z.string().nullable(),
  account_id: z.uuid().nullable(),
  account_name: z.string().nullable(),
  tier: z.number().int().nullable(),
  crm_systems: z.array(z.string()).nullable().transform((v) => (v ?? []).filter((x): x is (typeof CRM_SYSTEMS)[number] => (CRM_SYSTEMS as readonly string[]).includes(x))),
  bid_id: z.uuid().nullable(),
  bid_stage: z.string().nullable(),
  word_sort: z.string().nullable(),
  triage_status: z.string().nullable(),
  judge_score: z.number().nullable(),
  judge_reason: z.string().nullable(),
  title_en: z.string().nullable(),
});
type ListRow = z.infer<typeof listRow>;

const LIST_COLUMNS =
  "id, source_item_id, register, reference, title, buyer_name, country, lifecycle, published_on, deadline_at, awarded_on, contract_end, amount, currency, cpv_codes, supplier_names, dock_words, parsed_by, first_seen_at, url, name_status, account_id, account_name, tier, crm_systems, bid_id, bid_stage, word_sort, triage_status, judge_score, judge_reason, title_en";

/** A relevance score of 0–1 (out of 3) hides the notice by default; a person's Save for later keeps it. */
const LOW_RELEVANCE_MAX = 1;

function toRow(r: ListRow, now: Date): TenderRow {
  const t = { lifecycle: r.lifecycle, deadlineAt: r.deadline_at };
  const dismissed = r.triage_status === "dismissed";
  const kept = r.triage_status === "watching";
  const lowRelevance = !kept && (r.word_sort === "noise" || (r.judge_score !== null && r.judge_score <= LOW_RELEVANCE_MAX));
  const original = r.title ?? "(no title)";
  const english = r.title_en?.trim() || null;
  return {
    id: r.id,
    sourceItemId: r.source_item_id,
    register: r.register,
    reference: r.reference,
    title: english ?? original,
    titleOriginal: english && english !== original ? original : null,
    buyerName: r.buyer_name,
    country: r.country,
    countryName: countryName(r.country),
    lifecycle: r.lifecycle,
    lane: laneOf(t, now),
    daysLeft: daysLeft(t, now),
    publishedOn: r.published_on,
    deadlineAt: r.deadline_at,
    awardedOn: r.awarded_on,
    contractEnd: r.contract_end,
    amount: r.amount,
    currency: r.currency,
    cpvCodes: r.cpv_codes,
    supplierNames: r.supplier_names,
    dockWords: r.dock_words,
    parsedBy: r.parsed_by,
    firstSeenAt: r.first_seen_at,
    url: r.url,
    accountId: r.account_id,
    accountName: r.account_name,
    tier: r.tier,
    crmSystems: r.crm_systems,
    nameStatus: r.name_status,
    bidId: r.bid_id,
    bidStage: r.bid_stage,
    hidden: dismissed || lowRelevance,
    hiddenWhy: dismissed ? "dismissed" : lowRelevance ? "low_relevance" : null,
    relevanceReason: r.judge_reason,
    notices: [{ id: r.id, sourceItemId: r.source_item_id, url: r.url, title: english ?? original, publishedOn: r.published_on }],
  };
}

/** One card per procedure: the newest notice leads; the others are listed on it. */
function grouped(rows: TenderRow[]): TenderRow[] {
  return groupNotices(rows.map((r) => ({ ...r, title: r.titleOriginal ?? r.title }))).map(({ lead, notices }) => {
    const full = rows.find((r) => r.id === lead.id) ?? lead;
    return { ...full, notices: notices.flatMap((n) => rows.find((r) => r.id === n.id)?.notices ?? []) };
  });
}

export const tenderFiltersSchema = z.object({
  lane: z.enum([...TENDER_LANES, "all"]).catch("all"),
  view: z.enum(TENDER_VIEWS).catch("all"),
  tech: z.enum(TECH_FILTERS).catch("all"),
  source: z.enum(["all", "integration", "ai"]).catch("all"),
  country: z
    .string()
    .regex(/^[A-Z]{2}$/)
    .nullable()
    .catch(null),
  accounts: z.enum(["all", "in", "out"]).catch("all"),
  showHidden: z.boolean().catch(false),
  q: z.string().max(120).catch(""),
  record: z.uuid().nullable().catch(null),
});

export function parseTenderFilters(sp: Record<string, string | string[] | undefined>): TenderFilters {
  const one = (k: string) => {
    const v = sp[k];
    return Array.isArray(v) ? v[0] : v;
  };
  // Older links: ?dock=1 = any dock mentioned, ?new=1 = added this week.
  return tenderFiltersSchema.parse({
    lane: one("lane") ?? "all",
    view: one("view") ?? (one("new") === "1" ? "added" : "all"),
    tech: one("tech") ?? (one("dock") === "1" ? "any" : "all"),
    source: one("source") ?? "all",
    country: one("country")?.toUpperCase() ?? null,
    accounts: one("accounts") ?? "all",
    showHidden: one("hidden") === "1",
    q: one("q") ?? "",
    record: one("record") ?? null,
  });
}

const norm = (s: string) => s.normalize("NFKD").replace(/\p{M}/gu, "").toLowerCase();

const isNew = (r: Pick<TenderRow, "firstSeenAt">, now: Date) => now.getTime() - new Date(r.firstSeenAt).getTime() <= 7 * 86_400_000;

/** Quick views (Accounts pattern): each one a slice of the board. */
export function inView(r: TenderRow, view: TenderView, now: Date): boolean {
  switch (view) {
    case "all":
      return true;
    case "act_now":
      return r.lane === "closing_soon";
    case "bid_pending":
      return (r.lane === "open" || r.lane === "closing_soon") && (r.bidStage === null || r.bidStage === "undecided");
    case "planning":
      return r.lane === "early";
    case "unmatched":
      return !r.accountId;
    case "added":
      return isNew(r, now);
  }
}

/** Every filter except the quick view. */
function matchesFilters(r: TenderRow, f: TenderFilters): boolean {
  if (r.hidden && !f.showHidden) return false;
  if (f.country && r.country !== f.country) return false;
  if (f.accounts === "in" && !r.accountId) return false;
  if (f.accounts === "out" && r.accountId) return false;
  if (f.tech === "any" && r.dockWords.length === 0) return false;
  if (f.tech === "none" && r.dockWords.length > 0) return false;
  if (f.tech !== "all" && f.tech !== "any" && f.tech !== "none" && !r.dockWords.some((d) => d.vendor === f.tech)) return false;
  if (f.source === "ai" && r.parsedBy !== "ai_suggestion") return false;
  if (f.source === "integration" && r.parsedBy !== "code") return false;
  if (f.q) {
    const q = norm(f.q);
    if (![r.title, r.titleOriginal ?? "", r.buyerName, r.accountName ?? "", r.reference ?? "", ...r.supplierNames].some((s) => norm(s).includes(q))) return false;
  }
  return true;
}

const answerRow = z.object({
  id: z.uuid(),
  source_item_id: z.uuid(),
  group_key: z.string().nullable(),
  field: z.string(),
  value: z.unknown(),
  origin: z.string(),
  status: z.string(),
  account_id: z.uuid().nullable(),
  mention_id: z.uuid().nullable(),
});

const valueText = (v: unknown): string | null => (typeof v === "string" ? v : typeof v === "number" ? String(v) : null);

/** Tender suggestions and approvals on pages that are not register notices, one per page + group. */
async function otherFinds(supabase: Awaited<ReturnType<typeof createClient>>, registerItems: Set<string>): Promise<OtherTenderFind[]> {
  const { data, error } = await supabase
    .from("research_answer")
    .select("id, source_item_id, group_key, field, value, origin, status, account_id, mention_id")
    .like("field", "tender.%")
    .neq("status", "rejected")
    .order("created_at", { ascending: false })
    .limit(500);
  if (error) throw new Error(`tender suggestions: ${error.message}`);
  const rows = z.array(answerRow).parse(data ?? []).filter((r) => !registerItems.has(r.source_item_id));
  const groups = new Map<string, OtherTenderFind & { mentionId: string | null }>();
  for (const r of rows) {
    const key = `${r.source_item_id}:${r.group_key ?? r.id}`;
    const g = groups.get(key) ?? {
      key,
      sourceItemId: r.source_item_id,
      pageTitle: null,
      title: null,
      deadline: null,
      portal: null,
      estimatedValue: null,
      accountId: r.account_id,
      accountName: null,
      pendingName: null,
      origin: r.origin,
      status: r.status,
      mentionId: r.mention_id,
    };
    const v = valueText(r.value);
    if (r.field === "tender.title") g.title = v;
    else if (r.field === "tender.deadline") g.deadline = v;
    else if (r.field === "tender.portal") g.portal = v;
    else if (r.field === "tender.estimatedValue") g.estimatedValue = v;
    if (r.status === "proposed") g.status = "proposed";
    groups.set(key, g);
  }
  const list = [...groups.values()].filter((g) => g.title);
  const accountIds = [...new Set(list.map((g) => g.accountId).filter((x): x is string => !!x))];
  const mentionIds = [...new Set(list.map((g) => g.mentionId).filter((x): x is string => !!x))];
  const itemIds = [...new Set(list.map((g) => g.sourceItemId))];
  const [accounts, mentions, items] = await Promise.all([
    accountIds.length ? supabase.from("account").select("id, canonical_name").in("id", accountIds) : Promise.resolve({ data: [] as { id: string; canonical_name: string }[] }),
    mentionIds.length ? supabase.from("mention").select("id, raw_text").in("id", mentionIds) : Promise.resolve({ data: [] as { id: string; raw_text: string }[] }),
    itemIds.length ? supabase.from("source_item").select("id, title").in("id", itemIds) : Promise.resolve({ data: [] as { id: string; title: string | null }[] }),
  ]);
  const accountName = new Map((accounts.data ?? []).map((a) => [a.id, a.canonical_name]));
  const mentionName = new Map((mentions.data ?? []).map((m) => [m.id, m.raw_text]));
  const pageTitle = new Map((items.data ?? []).map((i) => [i.id, i.title]));
  return list.map(({ mentionId, ...g }) => ({
    ...g,
    accountName: g.accountId ? (accountName.get(g.accountId) ?? null) : null,
    pendingName: !g.accountId && mentionId ? (mentionName.get(mentionId) ?? null) : null,
    pageTitle: pageTitle.get(g.sourceItemId) ?? null,
  }));
}

export async function getTendersPage(filters: TenderFilters): Promise<TendersPage> {
  const user = await requireUser();
  const supabase = await createClient();
  const now = new Date();
  const { data, error } = await supabase.from("v_tender_list").select(LIST_COLUMNS).order("published_on", { ascending: false, nullsFirst: false }).limit(MAX_ROWS);
  if (error) throw new Error(`tenders: ${error.message}`);
  const notices = z
    .array(listRow)
    .parse(data ?? [])
    .map((r) => toRow(r, now));
  // One card per procedure (a notice and its update or award are one).
  const all = grouped(notices);
  // Counts leave hidden notices (low relevance, dismissed) out.
  const visible = all.filter((r) => !r.hidden);
  const insights = tenderInsights(visible, now);
  const byCountry = new Map<string, number>();
  for (const r of visible) if (r.country) byCountry.set(r.country, (byCountry.get(r.country) ?? 0) + 1);
  const others = await otherFinds(supabase, new Set(notices.map((r) => r.sourceItemId)));
  // `?record=`: exactly the tender holding this notice (owner, 18 Nov 2026: a link opens the tender itself), hidden or not.
  const filtered = filters.record
    ? all.filter((r) => r.id === filters.record || r.notices.some((n) => n.id === filters.record))
    : all.filter((r) => matchesFilters(r, filters));
  const viewCounts = Object.fromEntries(TENDER_VIEWS.map((v) => [v, filtered.filter((r) => inView(r, v, now)).length])) as Record<TenderView, number>;
  const rows = filters.record ? filtered : filtered.filter((r) => inView(r, filters.view, now));
  return {
    rows,
    total: all.length,
    insights,
    countries: [...byCountry.entries()].map(([code, count]) => ({ code, name: countryName(code) ?? code, count })).sort((a, b) => b.count - a.count),
    others,
    truncated: notices.length >= MAX_ROWS,
    hiddenCount: all.length - visible.length,
    viewCounts,
    canBid: user.tokenRole !== null,
  };
}

/** Account page › Tenders: every register tender whose buyer is this account. */
export async function getAccountTenders(accountId: string): Promise<TenderRow[]> {
  await requireUser();
  const supabase = await createClient();
  const { data, error } = await supabase.from("v_tender_list").select(LIST_COLUMNS).eq("account_id", accountId).order("published_on", { ascending: false }).limit(50);
  if (error) throw new Error(`account tenders: ${error.message}`);
  const now = new Date();
  return z
    .array(listRow)
    .parse(data ?? [])
    .map((r) => toRow(r, now));
}

/** For the Researcher: the board in a few lines. */
export async function summarizeTenders(input: { lane?: string; country?: string | null; accounts?: "all" | "in" | "out" }): Promise<{ summary: string; count: number }> {
  const filters = parseTenderFilters({ lane: input.lane, country: input.country ?? undefined, accounts: input.accounts });
  const page = await getTendersPage(filters);
  // The board shows every status; the Researcher may ask for one column.
  const rows = filters.lane === "all" ? page.rows : page.rows.filter((r) => r.lane === filters.lane);
  const lines = rows.slice(0, 25).map((r) => {
    const when = r.daysLeft !== null ? `${r.daysLeft}d left` : r.awardedOn ? `awarded ${r.awardedOn}` : (r.publishedOn ?? "");
    const who = r.accountName ?? `${r.buyerName} (not matched)`;
    const sup = r.supplierNames.length ? ` · won by ${r.supplierNames.join("; ")}` : "";
    const dock = r.dockWords.length ? ` · names ${r.dockWords.map((d) => d.vendor).join(", ")}` : "";
    const bid = r.bidStage ? ` · bid: ${r.bidStage}` : "";
    return `- [${r.lane}] ${r.title} — ${who}, ${r.countryName ?? "?"}, ${when}${sup}${dock}${bid} (tender ${r.id}) ${r.url}`;
  });
  const i = page.insights;
  const head = `${rows.length} of ${page.total} tenders match. Closing soon ${i.byLane.closing_soon}, needs a bid decision ${i.needsDecision}, early notices ${i.byLane.early}, buyers not in accounts ${i.newBuyers}.`;
  return { summary: [head, ...lines].join("\n"), count: rows.length };
}
