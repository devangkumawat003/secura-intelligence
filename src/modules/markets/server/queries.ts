import "server-only";
import type { Segment } from "@/shared/segment";
import { cache } from "react";
import { requireUser } from "@/shared/auth/session";
import { createClient } from "@/shared/supabase/server";
import {
  DEFAULT_COUNTRY_PRIORITY_PARAMS,
  countryPriorityWhy,
  dockClassOf,
  effectivePriority,
  isCompetitorVendor,
  isCountryPriority,
  priorityBucket,
  type CountryPriority,
  type CountryPriorityParams,
  type DockClass,
} from "../rules/country-priority";
import { isRuleLevel, type CountryFactSection, type RuleLevel } from "../rules/vocab";

// Reads for Markets and the country record (V7-5, S-local-31/32/40). RLS
// applies: every read uses the signed-in person's client. Lists are small
// (one row per country, facts per country) and capped at 1,000 rows a request.

const MAX = 1000;
const fail = (what: string, message: string): never => {
  throw new Error(`Could not load ${what}: ${message}`);
};

export type CountryMarketRow = {
  code: string;
  name: string;
  region: string | null;
  eu: boolean;
  eea: boolean;
  languages: string[];
  accounts: number;
  accountsWithDock: number;
  djiVerified: number;
  djiVerifiedByHand: number;
  djiNotVerified: number;
  makerNotNamed: number;
  competitor: number;
  openDockTenders: number;
  bindingRule: boolean;
  policeFireBan: boolean;
  chineseRuleLevel: RuleLevel | null;
  chineseRuleLabel: string | null;
  acceptedFacts: number;
  proposedFacts: number;
  computed: CountryPriority;
  priority: CountryPriority;
  bucket: CountryPriority | "no_dock";
  override: { value: CountryPriority; reason: string; by: string | null; at: string } | null;
  why: string;
};

export const getPriorityParams = cache(async (): Promise<CountryPriorityParams> => {
  const supabase = await createClient();
  const { data } = await supabase
    .from("rule_version")
    .select("params")
    .eq("rule", "country_priority")
    .is("valid_to", null)
    .order("valid_from", { ascending: false })
    .limit(1)
    .maybeSingle();
  const p = (data?.params ?? {}) as Record<string, unknown>;
  return {
    highMinVerifiedDji: typeof p.highMinVerifiedDji === "number" ? p.highMinVerifiedDji : DEFAULT_COUNTRY_PRIORITY_PARAMS.highMinVerifiedDji,
    mediumMinDji: typeof p.mediumMinDji === "number" ? p.mediumMinDji : DEFAULT_COUNTRY_PRIORITY_PARAMS.mediumMinDji,
  };
});

const userNames = async (ids: string[]): Promise<Map<string, string>> => {
  const out = new Map<string, string>();
  const want = [...new Set(ids)];
  if (want.length === 0) return out;
  const supabase = await createClient();
  const { data } = await supabase.from("app_user").select("id, display_name, email").in("id", want);
  for (const u of data ?? []) out.set(u.id, u.display_name ?? u.email ?? "a person");
  return out;
};

const PRIORITY_ORDER: Record<CountryPriority | "no_dock", number> = { high: 0, medium: 1, low: 2, no_dock: 3 };

/**
 * Every country with its counts and priority, sorted by Priority, then accounts with a dock.
 * S-local-107: `segment` (dfr | ssp) gives that side's account and dock counts (owner, 20 Nov 2026: All | DFR | SSP
 * on every page). The country priority (rule 9.14), open dock tenders and the "of which set by hand" count stay
 * country-wide.
 */
export const getCountryMarket = cache(async (segment: Segment | null = null): Promise<CountryMarketRow[]> => {
  const supabase = await createClient();
  const [{ data, error }, params] = await Promise.all([
    supabase.from("v_country_market").select("*").order("country_code").limit(MAX),
    getPriorityParams(),
  ]);
  if (error) fail("countries", error.message);
  const rows = data ?? [];
  const names = await userNames(rows.map((r) => r.priority_override_by).filter((x): x is string => !!x));
  return rows
    .map((r): CountryMarketRow => {
      // The side's counts (S-local-107), else the country's.
      const side = segment
        ? {
            accounts: (segment === "dfr" ? r.dfr_accounts : r.ssp_accounts) ?? 0,
            accountsWithDock: (segment === "dfr" ? r.dfr_accounts_with_dock : r.ssp_accounts_with_dock) ?? 0,
            djiVerified: (segment === "dfr" ? r.dfr_dji_verified : r.ssp_dji_verified) ?? 0,
            djiNotVerified: (segment === "dfr" ? r.dfr_dji_not_verified : r.ssp_dji_not_verified) ?? 0,
            makerNotNamed: (segment === "dfr" ? r.dfr_maker_not_named : r.ssp_maker_not_named) ?? 0,
            competitor: (segment === "dfr" ? r.dfr_competitor : r.ssp_competitor) ?? 0,
          }
        : null;
      const computed: CountryPriority = isCountryPriority(r.computed_priority) ? r.computed_priority : "low";
      const ov = isCountryPriority(r.priority_override) ? r.priority_override : null;
      const priority = effectivePriority(computed, ov);
      const input = {
        djiVerified: r.dji_verified ?? 0,
        djiNotVerified: r.dji_not_verified ?? 0,
        bindingRule: r.binding_rule ?? false,
        policeFireBan: r.police_fire_ban ?? false,
        djiVerifiedByHand: r.dji_verified_by_hand ?? 0,
        competitor: r.competitor ?? 0,
        makerNotNamed: r.maker_not_named ?? 0,
        openDockTenders: r.open_dock_tenders ?? 0,
      };
      return {
        code: r.country_code ?? "",
        name: r.name ?? r.country_code ?? "",
        region: r.region,
        eu: r.eu ?? false,
        eea: r.eea ?? false,
        languages: r.languages ?? [],
        accounts: side?.accounts ?? r.accounts ?? 0,
        accountsWithDock: side?.accountsWithDock ?? r.accounts_with_dock ?? 0,
        djiVerified: side?.djiVerified ?? input.djiVerified,
        djiVerifiedByHand: side ? Math.min(input.djiVerifiedByHand, side.djiVerified) : input.djiVerifiedByHand,
        djiNotVerified: side?.djiNotVerified ?? input.djiNotVerified,
        makerNotNamed: side?.makerNotNamed ?? input.makerNotNamed,
        competitor: side?.competitor ?? input.competitor,
        openDockTenders: input.openDockTenders,
        bindingRule: input.bindingRule,
        policeFireBan: input.policeFireBan,
        chineseRuleLevel: isRuleLevel(r.chinese_rule_level) ? r.chinese_rule_level : null,
        chineseRuleLabel: r.chinese_rule_label,
        acceptedFacts: r.accepted_facts ?? 0,
        proposedFacts: r.proposed_facts ?? 0,
        computed,
        priority,
        bucket: priorityBucket(priority, side?.accountsWithDock ?? r.accounts_with_dock ?? 0, ov !== null),
        override:
          ov && r.priority_override_at
            ? { value: ov, reason: r.priority_override_reason ?? "", by: r.priority_override_by ? (names.get(r.priority_override_by) ?? null) : null, at: r.priority_override_at }
            : null,
        why: countryPriorityWhy(input, params),
      };
    })
    .filter((r) => r.code)
    .sort((a, b) => PRIORITY_ORDER[a.bucket] - PRIORITY_ORDER[b.bucket] || b.accountsWithDock - a.accountsWithDock || a.name.localeCompare(b.name));
});

export async function getCountryRow(code: string): Promise<CountryMarketRow | null> {
  const all = await getCountryMarket();
  return all.find((r) => r.code === code) ?? null;
}

/* ---------------- facts and frameworks ---------------- */

export type CountryFactRow = {
  id: string;
  section: CountryFactSection;
  label: string;
  fact: string;
  meansForUs: string | null;
  whoDecides: string | null;
  ruleLevel: RuleLevel | null;
  coversPoliceFire: boolean | null;
  quote: string;
  status: "proposed" | "accepted" | "rejected";
  capturedVia: string;
  decidedAt: string | null;
  decidedBy: string | null;
  createdAt: string;
  page: { id: string; url: string; title: string | null; publisher: string | null };
};

export const getCountryFacts = cache(async (code: string): Promise<CountryFactRow[]> => {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("country_fact")
    .select("id, section, label, fact, means_for_us, who_decides, rule_level, covers_police_fire, quote, status, captured_via, decided_at, decided_by, created_at, source_item:source_item_id(id, url, title, publisher)")
    .eq("country", code)
    .neq("status", "rejected")
    .order("section")
    .order("created_at")
    .limit(MAX);
  if (error) fail("country facts", error.message);
  const rows = data ?? [];
  const names = await userNames(rows.map((r) => r.decided_by).filter((x): x is string => !!x));
  return rows.map((r) => ({
    id: r.id,
    section: r.section as CountryFactSection,
    label: r.label,
    fact: r.fact,
    meansForUs: r.means_for_us,
    whoDecides: r.who_decides,
    ruleLevel: isRuleLevel(r.rule_level) ? r.rule_level : null,
    coversPoliceFire: r.covers_police_fire,
    quote: r.quote,
    status: r.status as CountryFactRow["status"],
    capturedVia: r.captured_via,
    decidedAt: r.decided_at,
    decidedBy: r.decided_by ? (names.get(r.decided_by) ?? null) : null,
    createdAt: r.created_at,
    page: { id: r.source_item?.id ?? "", url: r.source_item?.url ?? "", title: r.source_item?.title ?? null, publisher: r.source_item?.publisher ?? null },
  }));
});

export type FrameworkRow = {
  id: string;
  name: string;
  whoCanBuy: string | null;
  value: string | null;
  term: string | null;
  holders: string | null;
  holderAccount: { id: string; name: string } | null;
  quote: string;
  status: "proposed" | "accepted";
  page: { id: string; url: string; title: string | null };
};

export const getFrameworks = cache(async (code: string): Promise<FrameworkRow[]> => {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("framework")
    .select("id, name, who_can_buy, value, term, holders, quote, status, holder:framework_holder_account_id(id, canonical_name), source_item:source_item_id(id, url, title)")
    .eq("country", code)
    .neq("status", "rejected")
    .order("name")
    .limit(MAX);
  if (error) fail("frameworks", error.message);
  return (data ?? []).map((r) => ({
    id: r.id,
    name: r.name,
    whoCanBuy: r.who_can_buy,
    value: r.value,
    term: r.term,
    holders: r.holders,
    holderAccount: r.holder ? { id: r.holder.id, name: r.holder.canonical_name } : null,
    quote: r.quote,
    status: r.status as FrameworkRow["status"],
    page: { id: r.source_item?.id ?? "", url: r.source_item?.url ?? "", title: r.source_item?.title ?? null },
  }));
});

/* ---------------- accounts, docks, tenders, resellers ---------------- */

export type DockAccountRow = {
  accountId: string;
  name: string;
  dockClass: DockClass;
  dock: string;
  evidence: "verified" | "likely" | "single_weak_source" | "sources_disagree" | null;
  setByHand: boolean;
  stage: string | null;
  nextAction: string | null;
  vendors: string[];
  parentDji: string | null;
};

const EVIDENCE_RANK: Record<string, number> = { verified: 0, likely: 1, single_weak_source: 2, sources_disagree: 3 };
const asEvidence = (v: string | null): DockAccountRow["evidence"] =>
  v === "verified" || v === "likely" || v === "single_weak_source" || v === "sources_disagree" ? v : null;

/** Every account in the country with a dock fact, each counted once by its strongest proof (S-local-30: no inheritance). */
export const getDockAccounts = cache(async (code: string): Promise<DockAccountRow[]> => {
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("claim")
    .select("id, subject_account_id, value, confidence, confidence_override, next_action, account:subject_account_id!inner(id, canonical_name, country_code, merged_into_id)")
    .eq("claim_type", "dock_deployment")
    .neq("status", "archived")
    .eq("account.country_code", code)
    .is("account.merged_into_id", null)
    .limit(MAX);
  if (error) fail("dock facts", error.message);
  const byAccount = new Map<string, { name: string; facts: Array<{ vendor: string | null; model: string | null; count: number | null; confidence: string; override: string | null; next: string | null }> }>();
  for (const c of data ?? []) {
    if (!c.account || !c.subject_account_id) continue;
    const v = (c.value ?? {}) as { vendor?: unknown; model?: unknown; count?: unknown };
    const entry = byAccount.get(c.subject_account_id) ?? { name: c.account.canonical_name, facts: [] };
    entry.facts.push({
      vendor: typeof v.vendor === "string" ? v.vendor : null,
      model: typeof v.model === "string" ? v.model : null,
      count: typeof v.count === "number" ? v.count : null,
      confidence: c.confidence,
      override: c.confidence_override,
      next: c.next_action,
    });
    byAccount.set(c.subject_account_id, entry);
  }
  const ids = [...byAccount.keys()];
  const profiles = new Map<string, { stage: string | null; parentDji: boolean; parentId: string | null }>();
  if (ids.length) {
    const { data: prof, error: profError } = await supabase.from("v_dfr_account_profile").select("account_id, dock_stage, parent_dji_dock_proven, parent_account_id").in("account_id", ids);
    // A failed read would show every dock with no stage: an error state instead.
    if (profError) fail("dock stages", profError.message);
    // S-local-45: the docks table shows the Dock stage (facts about the dock / DFR programme only).
    for (const p of prof ?? []) if (p.account_id) profiles.set(p.account_id, { stage: p.dock_stage, parentDji: p.parent_dji_dock_proven ?? false, parentId: p.parent_account_id });
  }
  const parentIds = [...new Set([...profiles.values()].filter((p) => p.parentDji && p.parentId).map((p) => p.parentId as string))];
  const parentNames = new Map<string, string>();
  if (parentIds.length) {
    const { data: parents, error: parentError } = await supabase.from("account").select("id, canonical_name").in("id", parentIds);
    if (parentError) fail("parent accounts", parentError.message);
    for (const p of parents ?? []) parentNames.set(p.id, p.canonical_name);
  }
  const rows: DockAccountRow[] = [];
  for (const [accountId, { name, facts }] of byAccount) {
    const cls = dockClassOf(facts.map((f) => ({ vendor: f.vendor, confidence: f.confidence, confidenceOverride: f.override })));
    if (!cls) continue;
    // The fact that set the class: best evidence among the facts of that class.
    const ofClass = facts.filter((f) => {
      const eff = f.override ?? f.confidence;
      const dji = (f.vendor ?? "").trim().toLowerCase().startsWith("dji");
      if (cls === "dji_verified") return dji && eff === "verified";
      if (cls === "dji_not_verified") return dji;
      if (cls === "competitor") return isCompetitorVendor(f.vendor);
      return true;
    });
    ofClass.sort((a, b) => (EVIDENCE_RANK[a.override ?? a.confidence] ?? 9) - (EVIDENCE_RANK[b.override ?? b.confidence] ?? 9));
    const top = ofClass[0];
    if (!top) continue;
    const dockWords = [top.vendor && !/^unknown$/i.test(top.vendor) ? top.vendor : "Dock", top.model, top.count && top.count > 1 ? `${top.count} docks` : null]
      .filter(Boolean)
      .join(", ");
    const p = profiles.get(accountId);
    rows.push({
      accountId,
      name,
      dockClass: cls,
      dock: dockWords,
      evidence: asEvidence(top.override ?? top.confidence),
      setByHand: top.override !== null && top.override !== top.confidence,
      stage: p?.stage ?? null,
      nextAction: top.next,
      vendors: [...new Set(facts.map((f) => f.vendor).filter((v): v is string => !!v && isCompetitorVendor(v)))],
      parentDji: p?.parentDji && p.parentId ? (parentNames.get(p.parentId) ?? null) : null,
    });
  }
  return rows.sort((a, b) => a.name.localeCompare(b.name));
});

export type AgencyTypeCount = { type: string; count: number };

/** Accounts per agency type in the country (not merged). */
export const getAgencyTypeCounts = cache(async (code: string): Promise<AgencyTypeCount[]> => {
  const supabase = await createClient();
  const counts = new Map<string, number>();
  for (let from = 0; from < 20000; from += MAX) {
    const { data, error } = await supabase
      .from("account_dfr_profile")
      .select("agency_type, account:account_id!inner(country_code, merged_into_id)")
      .eq("account.country_code", code)
      .is("account.merged_into_id", null)
      .order("account_id")
      .range(from, from + MAX - 1);
    if (error) fail("agency types", error.message);
    for (const r of data ?? []) {
      const t = r.agency_type ?? "unknown";
      counts.set(t, (counts.get(t) ?? 0) + 1);
    }
    if ((data ?? []).length < MAX) break;
  }
  return [...counts.entries()].map(([type, count]) => ({ type, count })).sort((a, b) => b.count - a.count);
});

export type OpenDockTender = { id: string; title: string | null; buyer: string; deadline: string | null; published: string | null; sourceItemId: string };

/** Tenders that mention docks and have no winner yet (same filter as v_country_market.open_dock_tenders). */
export const getOpenDockTenders = cache(async (code: string): Promise<OpenDockTender[]> => {
  const supabase = await createClient();
  const now = new Date().toISOString();
  const { data, error } = await supabase
    .from("register_record")
    .select("id, title, party_name, deadline_at, published_on, dock_words, source_item_id")
    .eq("kind", "tender")
    .eq("country", code)
    .in("lifecycle", ["early", "open"])
    .or(`deadline_at.is.null,deadline_at.gte.${now}`)
    .limit(MAX);
  if (error) fail("open dock tenders", error.message);
  const docky = (data ?? []).filter((r) => Array.isArray(r.dock_words) && r.dock_words.length > 0);
  if (docky.length === 0) return [];
  const { data: newer, error: newerError } = await supabase.from("source_item").select("supersedes_item_id").in("supersedes_item_id", docky.map((r) => r.source_item_id));
  if (newerError) fail("open dock tenders", newerError.message);
  const superseded = new Set((newer ?? []).map((n) => n.supersedes_item_id));
  return docky
    .filter((r) => !superseded.has(r.source_item_id))
    .map((r) => ({ id: r.id, title: r.title, buyer: r.party_name, deadline: r.deadline_at, published: r.published_on, sourceItemId: r.source_item_id }));
});

export type ResellerRow = { accountId: string; name: string; resellsFor: string | null };

export const getCountryResellers = cache(async (code: string): Promise<ResellerRow[]> => {
  const supabase = await createClient();
  const { data, error } = await supabase.from("v_country_resellers").select("account_id, name, resells_for").eq("country_code", code).order("name").limit(MAX);
  if (error) fail("resellers", error.message);
  return (data ?? []).filter((r) => r.account_id && r.name).map((r) => ({ accountId: r.account_id as string, name: r.name as string, resellsFor: r.resells_for }));
});

/* ---------------- sources ---------------- */

export type CountrySourceRow = {
  id: string;
  name: string;
  lane: string;
  cadenceDays: number;
  pagesTotal: number;
  pagesWithFacts: number;
  enabled: boolean;
};

export async function getCountrySources(code: string, offset: number, pageSize: number): Promise<{ rows: CountrySourceRow[]; total: number }> {
  const supabase = await createClient();
  const { data, error, count } = await supabase
    .from("v_feed_health")
    .select("feed_id, name, lane, cadence_days, pages_total, pages_with_facts, enabled", { count: "exact" })
    .eq("country", code)
    .order("pages_total", { ascending: false, nullsFirst: false })
    .order("name")
    .range(offset, offset + pageSize - 1);
  if (error) fail("sources", error.message);
  return {
    total: count ?? 0,
    rows: (data ?? []).map((r) => ({
      id: r.feed_id ?? "",
      name: r.name ?? "",
      lane: r.lane ?? "",
      cadenceDays: r.cadence_days ?? 0,
      pagesTotal: r.pages_total ?? 0,
      pagesWithFacts: r.pages_with_facts ?? 0,
      enabled: r.enabled ?? false,
    })),
  };
}

export type FactPageRow = { id: string; url: string; title: string | null; publisher: string | null; facts: number };

/** Saved pages behind the country's facts and frameworks (not rejected). */
export async function getCountryFactPages(code: string): Promise<FactPageRow[]> {
  const [facts, frameworks] = await Promise.all([getCountryFacts(code), getFrameworks(code)]);
  const pages = new Map<string, FactPageRow>();
  for (const p of [...facts.map((f) => ({ ...f.page })), ...frameworks.map((f) => ({ ...f.page, publisher: null }))]) {
    if (!p.id) continue;
    const prev = pages.get(p.id);
    pages.set(p.id, prev ? { ...prev, facts: prev.facts + 1 } : { id: p.id, url: p.url, title: p.title, publisher: p.publisher, facts: 1 });
  }
  return [...pages.values()].sort((a, b) => b.facts - a.facts || (a.title ?? a.url).localeCompare(b.title ?? b.url));
}

/* ---------------- reports ---------------- */

export type MarketReportRow = {
  id: string;
  name: string;
  covers: string;
  version: number;
  versions: number;
  builtAt: string | null;
  createdAt: string;
  status: "ready" | "proposed";
  changesMd: string | null;
  storagePath: string | null;
};

/** The latest version of each report, with how many versions it has. */
export async function getMarketReports(): Promise<MarketReportRow[]> {
  const supabase = await createClient();
  const { data, error } = await supabase.from("market_report").select("*").order("name").order("version", { ascending: false }).limit(MAX);
  if (error) fail("reports", error.message);
  const latest = new Map<string, MarketReportRow>();
  for (const r of data ?? []) {
    const prev = latest.get(r.name);
    if (prev) {
      prev.versions += 1;
      continue;
    }
    latest.set(r.name, {
      id: r.id,
      name: r.name,
      covers: r.covers,
      version: r.version,
      versions: 1,
      builtAt: r.built_at,
      createdAt: r.created_at,
      status: r.status as MarketReportRow["status"],
      changesMd: r.changes_md,
      storagePath: r.storage_path,
    });
  }
  return [...latest.values()];
}

/* ---------------- who may do what ---------------- */

export async function getMarketsViewer(): Promise<{ canDecide: boolean; canPropose: boolean }> {
  const user = await requireUser();
  return { canDecide: user.tokenRole === "approver" || user.tokenRole === "admin", canPropose: user.tokenRole !== null };
}
