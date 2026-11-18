import "server-only";
import { selectAll } from "@/shared/paging";
import { cache } from "react";
import { z } from "zod";
import { CLAIM_TYPES, DFR_STAGES, DOCK_VENDOR_UNKNOWN, factSentence } from "@/modules/claims";
import type { LeadMissingPart } from "@/modules/leads";
import { getLeadsPage } from "@/modules/leads/server";
import { requireUser } from "@/shared/auth/session";
import { createClient } from "@/shared/supabase/server";
import { PRIORITY_WORDS as W } from "@/shared/ui/words";
import { nextBestAction, type NextActionKind } from "../rules/next-action";
import { DEFAULT_PRIORITY_PARAMS, priorityFor, priorityRank, RECENCY_KINDS, type PriorityLevel, type PriorityParams } from "../rules/priority";

/**
 * Priority accounts, Buying signals and Stale records (owner decision 14).
 * Reads only: v_account_timeline, v_dfr_account_profile, v_stale_records,
 * v_tender_list, and the Leads page standings (rule 9.12, leads module).
 * Nothing here writes; every action is an existing screen a person opens.
 */
type Supabase = Awaited<ReturnType<typeof createClient>>;

export type SignalLine = { kind: string; origin: string; label: string; text: string; when: string; href: string | null; proof: boolean };
export type PriorityAccountRow = {
  accountId: string;
  name: string;
  countryCode: string | null;
  tier: number | null;
  priority: PriorityLevel;
  missing: LeadMissingPart[];
  qualified: boolean;
  signals: SignalLine[];
  latestSignalOn: string | null;
  next: { kind: NextActionKind; label: string; href: string } | null;
};
export type PriorityAccountsView = { rows: PriorityAccountRow[]; lowHidden: number; params: PriorityParams };
export type StaleRecordRow = { accountId: string; accountName: string; kind: "contact_role" | "stage"; label: string; since: string | null; href: string };

const fmt = (iso: string | null | undefined) => (iso ? new Intl.DateTimeFormat("en-GB", { day: "numeric", month: "short", year: "numeric", timeZone: "UTC" }).format(new Date(iso)) : "");

const timelineRow = z.object({
  account_id: z.uuid(),
  kind: z.string(),
  origin: z.string(),
  occurred_at: z.string(),
  ref_id: z.uuid().nullable(),
  source_item_id: z.uuid().nullable(),
  status: z.string().nullable(),
  title: z.string().nullable(),
  detail: z.unknown(),
});
type TimelineRow = z.infer<typeof timelineRow>;
const TIMELINE_COLUMNS = "account_id, kind, origin, occurred_at, ref_id, source_item_id, status, title, detail";

const factDetail = z
  .object({ stage: z.enum(DFR_STAGES).nullable().catch(null), value: z.record(z.string(), z.unknown()).catch({}) })
  .catch({ stage: null, value: {} });
const claimType = z.enum(CLAIM_TYPES);
const countDetail = z.object({ count: z.number().catch(0) }).catch({ count: 0 });
const CONFIDENCE_WORDS: Record<string, string> = { verified: "Verified", likely: "Likely", single_weak_source: "Single weak source", sources_disagree: "Sources disagree" };

/** One plain line per buying signal, with its link (the proof is one click away). */
export function signalLine(r: TimelineRow, accountName: string): SignalLine {
  const label = (W.kind as Record<string, string>)[r.kind] ?? r.kind;
  const when = fmt(r.occurred_at);
  if (r.origin === "fact") {
    const d = factDetail.parse(r.detail);
    const type = claimType.safeParse(r.kind);
    const text = type.success ? factSentence({ claimType: type.data, accountName, personName: null, value: d.value, stage: d.stage, eventDate: null, datePrecision: null }) : label;
    return { kind: r.kind, origin: r.origin, label, text: `${text} (${CONFIDENCE_WORDS[r.status ?? ""] ?? r.status})`, when, href: r.ref_id ? `/claims/${r.ref_id}` : null, proof: r.status === "verified" };
  }
  if (r.origin === "ai_suggestion") {
    const n = countDetail.parse(r.detail).count;
    return { kind: r.kind, origin: r.origin, label, text: `${W.suggestionsOnPage(n)}${r.title ? `: ${r.title}` : ""}`, when, href: r.source_item_id ? `/pages/${r.source_item_id}` : null, proof: false };
  }
  if (r.kind === "waiver_record") return { kind: r.kind, origin: r.origin, label, text: `${label} ${r.title ?? ""}`.trim(), when, href: r.source_item_id ? `/pages/${r.source_item_id}` : "/waivers", proof: false };
  if (r.kind === "tender_notice") return { kind: r.kind, origin: r.origin, label, text: r.title ?? label, when, href: "/tenders", proof: false };
  if (r.kind === "warm_intro") return { kind: r.kind, origin: r.origin, label, text: r.title ?? label, when, href: null, proof: false };
  if (r.origin === "event") {
    const d = z.object({ role: z.string().nullable().catch(null), personName: z.string().nullable().catch(null), seriesId: z.uuid().nullable().catch(null) }).catch({ role: null, personName: null, seriesId: null }).parse(r.detail);
    const who = [d.personName, d.role].filter(Boolean).join(", ");
    return { kind: r.kind, origin: r.origin, label, text: `${r.title ?? label}${who ? ` (${who})` : ""}`, when, href: d.seriesId ? `/events/${d.seriesId}` : null, proof: false };
  }
  if (r.kind === "research_run") return { kind: r.kind, origin: r.origin, label, text: label, when, href: null, proof: false };
  return { kind: r.kind, origin: r.origin, label, text: r.title ? `${label}: ${r.title}` : label, when, href: null, proof: false };
}

async function loadPriorityParams(supabase: Supabase): Promise<PriorityParams> {
  const now = new Date().toISOString();
  const { data } = await supabase.from("rule_version").select("params").eq("rule", "priority").eq("program", "dfr").lte("valid_from", now).or(`valid_to.is.null,valid_to.gt.${now}`).order("version", { ascending: false }).limit(1).maybeSingle();
  const p = z.object({ highSignalDays: z.number().int().positive(), mediumSignalDays: z.number().int().positive() }).safeParse(data?.params);
  return p.success ? p.data : DEFAULT_PRIORITY_PARAMS;
}

async function pagedTimeline(supabase: Supabase, sinceIso: string): Promise<TimelineRow[]> {
  const out: TimelineRow[] = [];
  for (let from = 0; from < 10_000; from += 1000) {
    const { data, error } = await supabase.from("v_account_timeline").select(TIMELINE_COLUMNS).gte("occurred_at", sinceIso).order("occurred_at", { ascending: false }).range(from, from + 999);
    if (error) throw new Error(`Could not load buying signals: ${error.message}`);
    out.push(...z.array(timelineRow).parse(data ?? []));
    if ((data ?? []).length < 1000) break;
  }
  return out;
}

const profileRow = z.object({ account_id: z.uuid(), canonical_name: z.string(), country_code: z.string().nullable(), tier: z.number().int().nullable(), dji_dock_proven: z.boolean().nullable(), candidate_count: z.number().int().nullable(), open_answers: z.number().int().nullable() });
const PROFILE_COLUMNS = "account_id, canonical_name, country_code, tier, dji_dock_proven, candidate_count, open_answers";

/** Inbox › Priority accounts: High and Medium, newest signal first within a level. */
export const getPriorityAccounts = cache(async (limit = 25): Promise<PriorityAccountsView> => {
  await requireUser();
  const supabase = await createClient();
  const now = new Date();
  const params = await loadPriorityParams(supabase);
  const since = new Date(now.getTime() - params.mediumSignalDays * 86_400_000).toISOString();

  const [timeline, tierProfiles, leadsPage, stale, tenders] = await Promise.all([
    pagedTimeline(supabase, since),
    selectAll((from, to) => supabase.from("v_dfr_account_profile").select(PROFILE_COLUMNS).in("tier", [1, 2]).order("account_id").range(from, to), { what: "Tier 1–2 accounts" }).then((data) => ({ data, error: null })),
    getLeadsPage(),
    supabase.from("v_stale_records").select("account_id, kind, person_id").eq("kind", "contact_role").limit(1000),
    supabase.from("v_tender_list").select("account_id, bid_stage, triage_status, word_sort").eq("lifecycle", "open").not("account_id", "is", null).limit(1000),
  ]);
  for (const r of [tierProfiles, stale, tenders]) if (r.error) throw new Error(`Could not load priority accounts: ${r.error.message}`);

  const profiles = new Map(z.array(profileRow).parse(tierProfiles.data ?? []).map((p) => [p.account_id, p]));
  const signalIds = [...new Set(timeline.map((t) => t.account_id))].filter((id) => !profiles.has(id));
  for (let i = 0; i < signalIds.length; i += 200) {
    const { data, error } = await supabase.from("v_dfr_account_profile").select(PROFILE_COLUMNS).in("account_id", signalIds.slice(i, i + 200));
    if (error) throw new Error(`Could not load priority accounts: ${error.message}`);
    for (const p of z.array(profileRow).parse(data ?? [])) profiles.set(p.account_id, p);
  }

  // Docks whose vendor is Unknown (owner, 3 Nov 2026): "Verify dock vendor" instead of "Find dock evidence".
  const { data: unknownDocks, error: dockError } = await supabase
    .from("claim")
    .select("subject_account_id")
    .eq("claim_type", "dock_deployment")
    .neq("status", "archived")
    .neq("confidence", "sources_disagree")
    .ilike("value->>vendor", DOCK_VENDOR_UNKNOWN)
    .not("subject_account_id", "is", null)
    .limit(1000);
  if (dockError) throw new Error(`Could not load priority accounts: ${dockError.message}`);
  const unknownVendor = new Set((unknownDocks ?? []).flatMap((r) => (r.subject_account_id ? [r.subject_account_id] : [])));

  const standing = new Map([...leadsPage.candidates, ...leadsPage.almost].map((c) => [c.accountId, c]));
  const openLead = new Map(leadsPage.leads.filter((l) => l.status !== "disqualified").map((l) => [l.accountId, l]));
  const staleContact = new Map<string, string>();
  for (const s of stale.data ?? []) if (s.account_id && s.person_id && !staleContact.has(s.account_id)) staleContact.set(s.account_id, s.person_id);
  const undecided = new Map<string, number>();
  for (const t of tenders.data ?? []) {
    if (!t.account_id || (t.bid_stage && t.bid_stage !== "undecided") || t.triage_status === "dismissed" || t.word_sort === "noise") continue;
    undecided.set(t.account_id, (undecided.get(t.account_id) ?? 0) + 1);
  }
  const byAccount = new Map<string, TimelineRow[]>();
  for (const t of timeline) byAccount.set(t.account_id, [...(byAccount.get(t.account_id) ?? []), t]);

  const rows: PriorityAccountRow[] = [];
  for (const p of profiles.values()) {
    const own = byAccount.get(p.account_id) ?? [];
    const recency = own.filter((t) => (RECENCY_KINDS as readonly string[]).includes(t.kind));
    const latest = recency[0]?.occurred_at ?? null;
    const lead = openLead.get(p.account_id) ?? null;
    const st = standing.get(p.account_id);
    // 9.12 criteria: the Leads page's standing when it has one, else what the profile shows.
    const missing: LeadMissingPart[] = st
      ? [...st.missing]
      : [...(p.dji_dock_proven ? [] : (["confirmed_dji_dock"] as const)), "approachable_champion", ...(p.tier === 1 || p.tier === 2 ? [] : (["scuba_tier"] as const))];
    const priority = lead ? "high" : priorityFor({ tier: p.tier, missing: lead ? [] : missing, latestSignalAt: latest }, params, now);
    const next = nextBestAction({
      accountId: p.account_id,
      tier: p.tier,
      missing: lead ? [] : missing,
      openLeadId: lead?.id ?? null,
      openLeadHasBrief: !!lead?.brief,
      undecidedTenders: undecided.get(p.account_id) ?? 0,
      pendingSuggestions: p.open_answers ?? 0,
      staleContactPersonId: staleContact.get(p.account_id) ?? null,
      unknownVendorDock: unknownVendor.has(p.account_id),
    });
    rows.push({
      accountId: p.account_id,
      name: p.canonical_name,
      countryCode: p.country_code,
      tier: p.tier,
      priority,
      missing: lead ? [] : missing,
      qualified: !!lead,
      signals: own.filter((t) => t.origin !== "stale").slice(0, 3).map((t) => signalLine(t, p.canonical_name)),
      latestSignalOn: latest ? fmt(latest) : null,
      next: next ? { ...next, label: W.actions[next.kind] } : null,
    });
  }
  rows.sort((a, b) => priorityRank(a.priority) - priorityRank(b.priority) || (b.latestSignalOn ? 1 : 0) - (a.latestSignalOn ? 1 : 0) || a.name.localeCompare(b.name));
  const shown = rows.filter((r) => r.priority !== "low");
  return { rows: shown.slice(0, Math.min(Math.max(1, limit), 100)), lowHidden: rows.length - shown.length, params };
});

/** Account page › Buying signals: newest first (all origins, stale records included). */
export async function getAccountTimeline(accountId: string, accountName: string, limit = 20): Promise<SignalLine[]> {
  await requireUser();
  const supabase = await createClient();
  const { data, error } = await supabase.from("v_account_timeline").select(TIMELINE_COLUMNS).eq("account_id", accountId).order("occurred_at", { ascending: false }).limit(Math.min(limit, 100));
  if (error) throw new Error(`Could not load buying signals: ${error.message}`);
  return z.array(timelineRow).parse(data ?? []).map((r) => signalLine(r, accountName));
}

/** Inbox › Stale records (9.5, FR-CHAMP-6). */
export async function getStaleRecords(limit = 30): Promise<{ rows: StaleRecordRow[]; total: number }> {
  await requireUser();
  const supabase = await createClient();
  // A view has no foreign keys to embed: the account names come in a second read.
  const { data, error, count } = await supabase.from("v_stale_records").select("account_id, kind, ref_id, person_id, label, since", { count: "exact" }).order("since", { ascending: true, nullsFirst: true }).range(0, Math.min(limit, 100) - 1);
  if (error) throw new Error(`Could not load stale records: ${error.message}`);
  const row = z.object({ account_id: z.uuid(), kind: z.enum(["contact_role", "stage"]), ref_id: z.uuid().nullable(), person_id: z.uuid().nullable(), label: z.string().nullable(), since: z.string().nullable() });
  const parsed = z.array(row).parse(data ?? []);
  const ids = [...new Set(parsed.map((r) => r.account_id))];
  const { data: accts } = ids.length ? await supabase.from("account").select("id, canonical_name").in("id", ids) : { data: [] };
  const nameOf = new Map((accts ?? []).map((a) => [a.id, a.canonical_name]));
  const rows = parsed.map((r) => ({
    accountId: r.account_id,
    accountName: nameOf.get(r.account_id) ?? "",
    kind: r.kind,
    label: r.kind === "contact_role" ? `${r.label ?? "A contact"} — ${W.kind.stale_contact_role}${r.since ? ` (last verified ${fmt(r.since)})` : " (never verified)"}` : W.kind.stale_stage,
    since: r.since ? fmt(r.since) : null,
    href: r.kind === "contact_role" && r.person_id ? `/people/${r.person_id}` : r.ref_id ? `/claims/${r.ref_id}` : `/accounts/${r.account_id}`,
  }));
  return { rows, total: count ?? rows.length };
}
