import "server-only";
import { selectAll } from "@/shared/paging";
import { cache } from "react";
import { z } from "zod";
import { CLAIM_TYPES, DFR_STAGES, DOCK_VENDOR_UNKNOWN, factSentence } from "@/modules/claims";
import type { LeadMissingPart } from "@/modules/leads";
import { leadsWithBrief } from "@/modules/leads/server";
import { requireUser } from "@/shared/auth/session";
import { loadRuleParams } from "@/shared/rule-params";
import { createClient } from "@/shared/supabase/server";
import { PRIORITY_WORDS as W } from "@/shared/ui/words";
import { nextBestAction, type NextActionKind } from "../rules/next-action";
import { DEFAULT_PRIORITY_PARAMS, priorityParamsSchema, priorityRank, type PriorityLevel, type PriorityParams } from "../rules/priority";
import { accountPriorities } from "./priority-inputs";

/**
 * Priority accounts, Buying signals and Stale records (owner decision 14).
 * Reads only: v_account_timeline, v_dfr_account_profile, v_stale_records,
 * v_tender_list, and the 9.12 standings (v_lead_standing, leads module).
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
  return (await loadRuleParams(supabase, "priority", priorityParamsSchema, { defaults: DEFAULT_PRIORITY_PARAMS })).params;
}

const profileRow = z.object({ account_id: z.uuid(), canonical_name: z.string(), country_code: z.string().nullable(), tier: z.number().int().nullable(), open_answers: z.number().int().nullable() });
const PROFILE_COLUMNS = "account_id, canonical_name, country_code, tier, open_answers";

/** v_dfr_account_profile rows for many accounts, 150 ids a request. */
async function profilesOf(supabase: Supabase, ids: string[]): Promise<Map<string, z.infer<typeof profileRow>>> {
  const out = new Map<string, z.infer<typeof profileRow>>();
  for (let i = 0; i < ids.length; i += 150) {
    const part = ids.slice(i, i + 150);
    const rows = await selectAll((from, to) => supabase.from("v_dfr_account_profile").select(PROFILE_COLUMNS).in("account_id", part).order("account_id").range(from, to), { what: "priority accounts" });
    for (const p of z.array(profileRow).parse(rows)) out.set(p.account_id, p);
  }
  return out;
}

/** The newest few timeline rows (not stale records) of each shown account, for its signal lines. */
async function recentLines(supabase: Supabase, ids: string[], sinceIso: string, perAccount: number): Promise<Map<string, TimelineRow[]>> {
  const out = new Map<string, TimelineRow[]>();
  for (let i = 0; i < ids.length; i += 50) {
    const part = ids.slice(i, i + 50);
    const rows = await selectAll(
      (from, to) => supabase.from("v_account_timeline").select(TIMELINE_COLUMNS).in("account_id", part).neq("origin", "stale").gte("occurred_at", sinceIso).order("occurred_at", { ascending: false }).order("ref_id").range(from, to),
      { what: "buying signals", cap: 100_000 },
    );
    for (const r of z.array(timelineRow).parse(rows)) {
      const list = out.get(r.account_id) ?? [];
      if (list.length < perAccount) list.push(r);
      out.set(r.account_id, list);
    }
  }
  return out;
}

/**
 * Inbox › Priority accounts: High and Medium, newest signal first within a level. Levels come from
 * `accountPriorities` (the same as the detect_changes job): 9.12 parts from v_lead_standing, the newest buying
 * signal by when it happened. Every source is read in full pages (no silent 1,000 or 10,000 row cut).
 */
export const getPriorityAccounts = cache(async (limit = 25): Promise<PriorityAccountsView> => {
  await requireUser();
  const supabase = await createClient();
  const now = new Date();
  const params = await loadPriorityParams(supabase);
  const since = new Date(now.getTime() - params.mediumSignalDays * 86_400_000).toISOString();

  const [levels, stale, tenders, unknownDocks] = await Promise.all([
    accountPriorities(supabase, params, now),
    selectAll((from, to) => supabase.from("v_stale_records").select("account_id, kind, person_id").eq("kind", "contact_role").order("account_id").order("person_id").range(from, to), { what: "stale records" }),
    selectAll((from, to) => supabase.from("v_tender_list").select("id, account_id, bid_stage, triage_status, word_sort").eq("lifecycle", "open").not("account_id", "is", null).order("id").range(from, to), { what: "open tenders" }),
    // Docks whose vendor is Unknown (owner, 3 Nov 2026): "Verify dock vendor" instead of "Find dock evidence".
    selectAll(
      (from, to) =>
        supabase
          .from("claim")
          .select("id, subject_account_id")
          .eq("claim_type", "dock_deployment")
          .neq("status", "archived")
          .neq("confidence", "sources_disagree")
          .ilike("value->>vendor", DOCK_VENDOR_UNKNOWN)
          .not("subject_account_id", "is", null)
          .order("id")
          .range(from, to),
      { what: "docks of unknown vendor" },
    ),
  ]);
  const unknownVendor = new Set(unknownDocks.flatMap((r) => (r.subject_account_id ? [r.subject_account_id] : [])));
  const staleContact = new Map<string, string>();
  for (const s of stale) if (s.account_id && s.person_id && !staleContact.has(s.account_id)) staleContact.set(s.account_id, s.person_id);
  const undecided = new Map<string, number>();
  for (const t of tenders) {
    if (!t.account_id || (t.bid_stage && t.bid_stage !== "undecided") || t.triage_status === "dismissed" || t.word_sort === "noise") continue;
    undecided.set(t.account_id, (undecided.get(t.account_id) ?? 0) + 1);
  }

  const above = [...levels.values()].filter((p) => p.level !== "low");
  // Low among the accounts that could rank (a 9.12 standing or a recent signal), as before.
  const lowHidden = levels.size - above.length;
  const profiles = await profilesOf(supabase, above.map((p) => p.accountId));
  const ranked = above
    .flatMap((p) => {
      const prof = profiles.get(p.accountId);
      return prof ? [{ p, prof }] : [];
    })
    .sort((a, b) => priorityRank(a.p.level) - priorityRank(b.p.level) || (b.p.latestSignalOn ?? "").localeCompare(a.p.latestSignalOn ?? "") || a.prof.canonical_name.localeCompare(b.prof.canonical_name));
  const shown = ranked.slice(0, Math.min(Math.max(1, limit), 100));

  const ids = shown.map((x) => x.p.accountId);
  const openLeadIds = shown.flatMap((x) => (x.p.standing?.openLeadId ? [x.p.standing.openLeadId] : []));
  const [lines, withBrief] = await Promise.all([recentLines(supabase, ids, since, 3), leadsWithBrief(supabase, openLeadIds)]);

  const rows: PriorityAccountRow[] = shown.map(({ p, prof }) => {
    const leadId = p.standing?.openLeadId ?? null;
    const tier = p.standing?.tier ?? prof.tier;
    const next = nextBestAction({
      accountId: p.accountId,
      tier,
      missing: p.missing,
      openLeadId: leadId,
      openLeadHasBrief: leadId ? withBrief.has(leadId) : false,
      undecidedTenders: undecided.get(p.accountId) ?? 0,
      pendingSuggestions: prof.open_answers ?? 0,
      staleContactPersonId: staleContact.get(p.accountId) ?? null,
      unknownVendorDock: unknownVendor.has(p.accountId),
    });
    return {
      accountId: p.accountId,
      name: prof.canonical_name,
      countryCode: prof.country_code,
      tier,
      priority: p.level,
      missing: p.missing,
      qualified: leadId !== null,
      signals: (lines.get(p.accountId) ?? []).map((t) => signalLine(t, prof.canonical_name)),
      latestSignalOn: p.latestSignalOn ? fmt(p.latestSignalOn) : null,
      next: next ? { ...next, label: W.actions[next.kind] } : null,
    };
  });
  return { rows, lowHidden: Math.max(0, lowHidden), params };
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
