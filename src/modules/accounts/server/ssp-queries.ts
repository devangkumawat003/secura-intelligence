import "server-only";
import { cache } from "react";
import { z } from "zod";
import { requireUser } from "@/shared/auth/session";
import { createClient } from "@/shared/supabase/server";
import { countryName } from "@/shared/shell/scope";

/**
 * Owner decision 31 (S-local-112): Accounts › SSP. Reads the SSP accounts with their research record (entered as it
 * is, never facts) and their status. About 160 rows, so the list reads them all and filters, nests and pages in code.
 */

export const REVIEW_STATUSES = ["qualified", "parked", "disqualified"] as const;
export type ReviewStatus = (typeof REVIEW_STATUSES)[number];
export const EVIDENCE_LEVELS = ["dji", "dock", "drone", "mention", "none"] as const;
export type EvidenceLevel = (typeof EVIDENCE_LEVELS)[number];

export type SspRow = {
  id: string;
  parentId: string | null;
  name: string;
  kind: string;
  agencyType: string | null;
  countryCode: string | null;
  countryName: string | null;
  domain: string | null;
  website: string | null;
  linkedinUrl: string | null;
  evidence: EvidenceLevel;
  djiDock: string | null;
  usesFlytbase: boolean;
  partners: string[];
  revenue: { amount: number; currency: string; year: number | null; scope: string | null; basis: string | null } | null;
  hasResearch: boolean;
  status: ReviewStatus | null;
  reason: string | null;
  notes: string | null;
  setBy: string | null;
  setAt: string | null;
};

const profileRow = z.object({
  account_id: z.string(),
  parent_account_id: z.string().nullable(),
  canonical_name: z.string(),
  kind: z.string(),
  agency_type: z.string().nullable(),
  country_code: z.string().nullable(),
  domain: z.string().nullable(),
});
const researchRow = z.object({
  account_id: z.string(),
  website: z.string().nullable(),
  linkedin_url: z.string().nullable(),
  drone_evidence: z.enum(EVIDENCE_LEVELS),
  dji_dock: z.string().nullable(),
  uses_flytbase: z.boolean(),
  partners: z.array(z.string()),
  revenue_amount: z.coerce.number().nullable(),
  revenue_currency: z.string().nullable(),
  revenue_year: z.number().nullable(),
  revenue_scope: z.string().nullable(),
  revenue_basis: z.string().nullable(),
});
const statusRow = z.object({
  account_id: z.string(),
  status: z.enum(REVIEW_STATUSES).nullable(),
  reason: z.string().nullable(),
  notes: z.string().nullable(),
  set_by: z.string().nullable(),
  set_at: z.string().nullable(),
});

async function pages<T>(read: (from: number) => PromiseLike<{ data: unknown[] | null; error: { message: string } | null }>, schema: z.ZodType<T>): Promise<T[]> {
  const out: T[] = [];
  for (let from = 0; ; from += 1000) {
    const { data, error } = await read(from);
    if (error) throw new Error(error.message);
    out.push(...(data ?? []).map((r) => schema.parse(r)));
    if ((data ?? []).length < 1000) return out;
  }
}

/** Every SSP account with its research and status (one read per table, paged by 1,000). */
export const listSspRows = cache(async (): Promise<SspRow[]> => {
  await requireUser();
  const db = await createClient();
  const [profiles, research, statuses] = await Promise.all([
    pages((from) => db.from("v_dfr_account_profile").select("account_id, parent_account_id, canonical_name, kind, agency_type, country_code, domain").eq("segment", "ssp").order("account_id").range(from, from + 999), profileRow),
    pages((from) => db.from("account_research").select("account_id, website, linkedin_url, drone_evidence, dji_dock, uses_flytbase, partners, revenue_amount, revenue_currency, revenue_year, revenue_scope, revenue_basis").order("account_id").range(from, from + 999), researchRow),
    pages((from) => db.from("account_review_status").select("account_id, status, reason, notes, set_by, set_at").order("account_id").range(from, from + 999), statusRow),
  ]);
  const res = new Map(research.map((r) => [r.account_id, r]));
  const st = new Map(statuses.map((r) => [r.account_id, r]));
  return profiles.map((p) => {
    const r = res.get(p.account_id);
    const s = st.get(p.account_id);
    return {
      id: p.account_id,
      parentId: p.parent_account_id,
      name: p.canonical_name,
      kind: p.kind,
      agencyType: p.agency_type,
      countryCode: p.country_code,
      countryName: p.country_code ? countryName(p.country_code) : null,
      domain: p.domain,
      website: r?.website ?? (p.domain ? `https://${p.domain}` : null),
      linkedinUrl: r?.linkedin_url ?? null,
      evidence: r?.drone_evidence ?? "none",
      djiDock: r?.dji_dock ?? null,
      usesFlytbase: r?.uses_flytbase ?? false,
      partners: r?.partners ?? [],
      revenue: r && r.revenue_amount !== null ? { amount: r.revenue_amount, currency: r.revenue_currency ?? "EUR", year: r.revenue_year, scope: r.revenue_scope, basis: r.revenue_basis } : null,
      hasResearch: Boolean(r),
      status: s?.status ?? null,
      reason: s?.reason ?? null,
      notes: s?.notes ?? null,
      setBy: s?.set_by ?? null,
      setAt: s?.set_at ?? null,
    };
  });
});

const quoted = z.object({ quote: z.string().optional().default(""), quote_original: z.string().optional(), source_url: z.string().optional().default("") });
const recordSchema = z.object({
  docks: z.array(quoted.extend({ maker: z.string().optional().default("Unknown"), model: z.string().optional().default(""), role: z.string().optional().default(""), client_or_site: z.string().optional().default(""), status_words: z.string().optional().default(""), page_date: z.string().optional().default("") })).default([]),
  drone_operations: z.array(quoted.extend({ kind: z.string().optional().default(""), role: z.string().optional().default(""), summary: z.string().optional().default(""), maker: z.string().optional().default(""), model: z.string().optional().default(""), client_or_site: z.string().optional().default(""), page_date: z.string().optional().default("") })).default([]),
  software: z.array(quoted.extend({ name: z.string().optional().default("") })).default([]),
  partners: z.array(quoted.extend({ partner: z.string(), relation: z.string().optional().default(""), page_date: z.string().optional().default("") })).default([]),
  other_drone_suppliers: z.array(quoted.extend({ name: z.string().optional().default(""), relation: z.string().optional().default("") })).default([]),
  revenue: z.array(quoted.extend({ amount: z.coerce.number(), currency: z.string().optional().default("EUR"), year: z.number().nullable().optional(), scope: z.string().optional().default("company"), basis: z.string().optional().default(""), note: z.string().optional().default("") })).default([]),
  employees: z.object({ value: z.string(), source_url: z.string().optional().default("") }).nullable().default(null),
  structure: z.object({ parent: z.object({ name: z.string(), source_url: z.string().optional().default("") }).nullable().default(null), regional_bodies: z.array(z.object({ name: z.string(), place: z.string().optional().default(""), source_url: z.string().optional().default("") })).default([]) }).default({ parent: null, regional_bodies: [] }),
  linkedin: z.object({ url: z.string(), page_name: z.string().optional().default(""), location: z.string().optional().default(""), followers: z.union([z.string(), z.number()]).nullable().optional() }).nullable().default(null),
  linkedin_posts: z.array(quoted.extend({ author: z.string().optional().default(""), date_shown: z.string().optional().default(""), about: z.string().optional().default(""), post_url: z.string().optional().default("") })).default([]),
  browser_checks: z.array(quoted.extend({ url: z.string().optional().default(""), found: z.string().optional().default("") })).default([]),
  pages_checked: z.object({ opened: z.number().default(0), read: z.number().default(0), websites: z.array(z.string()).default([]) }).default({ opened: 0, read: 0, websites: [] }),
  gaps: z.string().nullable().default(null),
});
export type SspRecord = z.infer<typeof recordSchema>;

export type SspDetail = {
  row: SspRow;
  parent: { id: string; name: string } | null;
  children: { id: string; name: string }[];
  summary: string | null;
  source: string | null;
  researchedOn: string | null;
  record: SspRecord | null;
  setByName: string | null;
  contacts: { personId: string; name: string; title: string | null; status: string | null }[];
  crm: { system: string; name: string; kind: string; status: string }[];
};

/** One SSP account for the side panel: the research record, the status and who set it, contacts and CRM links. */
export async function getSspDetail(accountId: string): Promise<SspDetail | null> {
  const rows = await listSspRows();
  const row = rows.find((r) => r.id === accountId);
  if (!row) return null;
  const db = await createClient();
  const [research, contacts, crm, user] = await Promise.all([
    db.from("account_research").select("summary, source, researched_on, record").eq("account_id", accountId).maybeSingle(),
    db.from("v_contact_list").select("person_id, full_name, title, contact_status, is_former").eq("account_id", accountId).limit(50),
    db.from("crm_link").select("crm_system, crm_name, kind, crm_status, gone_at").eq("account_id", accountId),
    row.setBy ? db.from("app_user").select("display_name, email").eq("id", row.setBy).maybeSingle() : Promise.resolve({ data: null, error: null }),
  ]);
  for (const r of [research, contacts, crm, user]) if (r.error) throw new Error(r.error.message);
  const parsed = research.data ? recordSchema.safeParse(research.data.record) : null;
  const rank = (s: string | null) => ({ champion: 0, decision_maker: 1, drone_advocate: 2 } as Record<string, number>)[s ?? ""] ?? 3;
  const byId = new Map(rows.map((r) => [r.id, r]));
  const parentRow = row.parentId ? byId.get(row.parentId) : undefined;
  return {
    row,
    parent: parentRow ? { id: parentRow.id, name: parentRow.name } : null,
    children: rows.filter((r) => r.parentId === row.id).map((r) => ({ id: r.id, name: r.name })).sort((a, b) => a.name.localeCompare(b.name)),
    summary: research.data?.summary ?? null,
    source: research.data?.source ?? null,
    researchedOn: research.data?.researched_on ?? null,
    record: parsed?.success ? parsed.data : null,
    setByName: user.data ? (user.data.display_name || user.data.email) : null,
    contacts: (contacts.data ?? [])
      .filter((c) => !c.is_former && c.contact_status !== "not_relevant" && c.person_id && c.full_name)
      .sort((a, b) => rank(a.contact_status) - rank(b.contact_status))
      .slice(0, 6)
      .map((c) => ({ personId: c.person_id as string, name: c.full_name as string, title: c.title, status: c.contact_status })),
    crm: (crm.data ?? []).filter((c) => !c.gone_at).map((c) => ({ system: c.crm_system, name: c.crm_name, kind: c.kind, status: c.crm_status })),
  };
}

export type SspExtras = {
  events: { editionId: string; series: string; edition: string; date: string | null; role: string; words: string }[];
  pendingSuggestions: number;
};

/** The popup's extra lists: events the account was at (event_presence) and AI suggestions waiting for review. */
export async function getSspExtras(accountId: string): Promise<SspExtras> {
  await requireUser();
  const db = await createClient();
  const [presence, pending] = await Promise.all([
    db.from("event_presence").select("edition_id, role, words").eq("account_id", accountId).limit(50),
    db.from("research_answer").select("id", { count: "exact", head: true }).eq("account_id", accountId).eq("status", "proposed"),
  ]);
  if (presence.error) throw new Error(presence.error.message);
  if (pending.error) throw new Error(pending.error.message);
  const editionIds = [...new Set((presence.data ?? []).map((p) => p.edition_id))];
  const editions = editionIds.length
    ? await db.from("event_edition").select("id, series_id, edition_label, start_date").in("id", editionIds.slice(0, 50))
    : { data: [], error: null };
  if (editions.error) throw new Error(editions.error.message);
  const seriesIds = [...new Set((editions.data ?? []).map((e) => e.series_id))];
  const series = seriesIds.length ? await db.from("event_series").select("id, name").in("id", seriesIds.slice(0, 50)) : { data: [], error: null };
  if (series.error) throw new Error(series.error.message);
  const ed = new Map((editions.data ?? []).map((e) => [e.id, e]));
  const se = new Map((series.data ?? []).map((x) => [x.id, x.name]));
  return {
    events: (presence.data ?? [])
      .map((p) => {
        const e = ed.get(p.edition_id);
        return { editionId: p.edition_id, series: (e && se.get(e.series_id)) ?? "Event", edition: e?.edition_label ?? "", date: e?.start_date ?? null, role: p.role, words: p.words };
      })
      .sort((a, b) => (b.date ?? "").localeCompare(a.date ?? "")),
    pendingSuggestions: pending.count ?? 0,
  };
}
