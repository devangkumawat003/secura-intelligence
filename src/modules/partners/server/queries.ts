import "server-only";
import { cache } from "react";
import { z } from "zod";
import { inChunks } from "@/shared/paging";
import { requireUser } from "@/shared/auth/session";
import { createClient } from "@/shared/supabase/server";
import { getEnglish } from "@/modules/extraction/server";
import { groupByEdition, nextEdition, type PartnerEdition, type PartnerEventRow } from "../rules/events";
import { PARTNER_TYPES, partnerSource, type PartnerSource, type PartnerType } from "../rules/vocab";

/**
 * Partners queries (S-local-58). Partners are a small list (the partners page has 90, the CRM about 140), so the
 * list loads every partner row (≤ 1,000), filters and sorts by name here, and pages 50 at a time.
 */
type Supabase = Awaited<ReturnType<typeof createClient>>;
const MAX = 1000;

const partnerRow = z.object({
  id: z.uuid(),
  account_id: z.uuid(),
  partner_type: z.enum(PARTNER_TYPES),
  is_priority: z.boolean(),
  region: z.string().nullable(),
  website_item_id: z.uuid().nullable(),
  crm_link_id: z.uuid().nullable(),
  notes: z.string().nullable(),
  account: z.object({ canonical_name: z.string(), country_code: z.string().nullable(), domain: z.string().nullable() }).nullable(),
  crm_link: z.object({ crm_system: z.string(), crm_status: z.string().nullable(), account_manager: z.string().nullable() }).nullable(),
});
const SELECT = "id, account_id, partner_type, is_priority, region, website_item_id, crm_link_id, notes, account:account!partner_account_id_fkey(canonical_name, country_code, domain), crm_link(crm_system, crm_status, account_manager)";

const eventRow = z.object({
  edition_id: z.uuid(),
  series_name: z.string(),
  edition_label: z.string(),
  year: z.number().nullable(),
  start_date: z.string().nullable(),
  end_date: z.string().nullable(),
  edition_status: z.string(),
  account_id: z.uuid(),
  via: z.enum(["presence", "person"]),
  role: z.string(),
  person_id: z.uuid().nullable(),
  person_name: z.string().nullable(),
  review_status: z.string(),
  row_id: z.uuid(),
  source_item_id: z.uuid().nullable(),
  words: z.string().nullable(),
});
const EVENT_SELECT = "edition_id, series_name, edition_label, year, start_date, end_date, edition_status, account_id, via, role, person_id, person_name, review_status, row_id, source_item_id, words";
const toEvent = (r: z.infer<typeof eventRow>): PartnerEventRow => ({
  editionId: r.edition_id, seriesName: r.series_name, seriesNameOriginal: null, editionLabel: r.edition_label, year: r.year, startDate: r.start_date, endDate: r.end_date,
  editionStatus: r.edition_status, accountId: r.account_id, via: r.via, role: r.role, personId: r.person_id, personName: r.person_name,
  pending: r.review_status === "pending", rowId: r.row_id, sourceItemId: r.source_item_id, words: r.words,
});

export type PartnerListRow = {
  id: string;
  accountId: string;
  name: string;
  type: PartnerType;
  isPriority: boolean;
  region: string | null;
  countryCode: string | null;
  source: PartnerSource;
  crmSystem: string | null;
  events: number;
  next: PartnerEdition | null;
};

export type PartnerFilters = { type: string; region: string; source: string; q: string; offset: number; limit: number };

const today = () => new Date().toISOString().slice(0, 10);

async function eventsFor(supabase: Supabase, accountIds: string[]): Promise<PartnerEventRow[]> {
  const out: PartnerEventRow[] = [];
  for (let i = 0; i < accountIds.length; i += 150) {
    const { data, error } = await supabase.from("v_event_partners").select(EVENT_SELECT).in("account_id", accountIds.slice(i, i + 150)).limit(MAX);
    if (error) throw new Error(`partner events: ${error.message}`);
    out.push(...z.array(eventRow).parse(data ?? []).map(toEvent));
  }
  // Event names in English first (owner, 19 Nov 2026); the saved name stays as seriesNameOriginal.
  const english = await getEnglish(out.map((r) => r.seriesName));
  return out.map((r) => {
    const en = english.get(r.seriesName);
    return en && en !== r.seriesName ? { ...r, seriesName: en, seriesNameOriginal: r.seriesName } : r;
  });
}

async function loadPartners(supabase: Supabase): Promise<z.infer<typeof partnerRow>[]> {
  const { data, error } = await supabase.from("partner").select(SELECT).limit(MAX);
  if (error) throw new Error(`partners: ${error.message}`);
  return z.array(partnerRow).parse(data ?? []);
}

/** `/partners`: filtered, sorted by name, one page; plus the filter options and the total. */
export async function listPartners(f: PartnerFilters): Promise<{ rows: PartnerListRow[]; total: number; regions: string[] }> {
  await requireUser();
  const supabase = await createClient();
  const all = await loadPartners(supabase);
  const regions = [...new Set(all.map((p) => p.region).filter((r): r is string => Boolean(r)))].sort();
  const q = f.q.toLowerCase();
  const kept = all
    .filter((p) => !f.type || p.partner_type === f.type)
    .filter((p) => !f.region || p.region === f.region)
    .filter((p) => !f.source || partnerSource({ websiteItemId: p.website_item_id, crmLinkId: p.crm_link_id }) === f.source)
    .filter((p) => !q || (p.account?.canonical_name ?? "").toLowerCase().includes(q))
    .sort((a, b) => (a.account?.canonical_name ?? "").localeCompare(b.account?.canonical_name ?? ""));
  const page = kept.slice(f.offset, f.offset + f.limit);
  const events = await eventsFor(supabase, page.map((p) => p.account_id));
  const now = today();
  const rows = page.map((p): PartnerListRow => {
    const eds = groupByEdition(events.filter((e) => e.accountId === p.account_id));
    return {
      id: p.id, accountId: p.account_id, name: p.account?.canonical_name ?? "", type: p.partner_type, isPriority: p.is_priority, region: p.region, countryCode: p.account?.country_code ?? null,
      source: partnerSource({ websiteItemId: p.website_item_id, crmLinkId: p.crm_link_id }), crmSystem: p.crm_link?.crm_system ?? null,
      events: eds.length, next: nextEdition(eds, now),
    };
  });
  return { rows, total: kept.length, regions };
}

export type PartnerEditionView = PartnerEdition & { accounts: Array<{ accountId: string; name: string }> };
export type PartnerRecord = {
  id: string;
  accountId: string;
  name: string;
  type: PartnerType;
  isPriority: boolean;
  region: string | null;
  countryCode: string | null;
  domain: string | null;
  notes: string | null;
  source: PartnerSource;
  websiteItemId: string | null;
  crm: { system: string; status: string | null; accountManager: string | null } | null;
  editions: PartnerEditionView[];
  next: PartnerEdition | null;
};

/** Our accounts (not partners) at each edition, through their people or a presence (v_event_accounts). */
async function ourAccountsAt(supabase: Supabase, editionIds: string[]): Promise<Map<string, Array<{ accountId: string; name: string }>>> {
  const out = new Map<string, Array<{ accountId: string; name: string }>>();
  if (editionIds.length === 0) return out;
  const { data, error } = await supabase.from("v_event_accounts").select("edition_id, account_id, account_name").in("edition_id", editionIds).limit(MAX);
  if (error) throw new Error(`accounts at editions: ${error.message}`);
  const rows = z.array(z.object({ edition_id: z.uuid(), account_id: z.uuid(), account_name: z.string() })).parse(data ?? []);
  const ids = [...new Set(rows.map((r) => r.account_id))];
  const partnerIds = new Set<string>();
  for (let i = 0; i < ids.length; i += 150) {
    const { data: pd, error: pe } = await supabase.from("partner").select("account_id").in("account_id", ids.slice(i, i + 150));
    if (pe) throw new Error(`partner accounts: ${pe.message}`);
    for (const p of pd ?? []) partnerIds.add(p.account_id);
  }
  for (const r of rows) {
    if (partnerIds.has(r.account_id)) continue;
    const list = out.get(r.edition_id) ?? [];
    if (!list.some((a) => a.accountId === r.account_id)) list.push({ accountId: r.account_id, name: r.account_name });
    out.set(r.edition_id, list);
  }
  for (const list of out.values()) list.sort((a, b) => a.name.localeCompare(b.name));
  return out;
}

/** `/partners/[id]`: the partner, its editions (roles, people) and our accounts at each one. Null when not found. */
export const getPartner = cache(async (id: string): Promise<PartnerRecord | null> => {
  await requireUser();
  if (!z.uuid().safeParse(id).success) return null;
  const supabase = await createClient();
  const { data, error } = await supabase.from("partner").select(SELECT).eq("id", id).maybeSingle();
  if (error) throw new Error(`partner: ${error.message}`);
  if (!data) return null;
  const p = partnerRow.parse(data);
  const eds = groupByEdition(await eventsFor(supabase, [p.account_id]));
  const accounts = await ourAccountsAt(supabase, eds.map((e) => e.editionId));
  return {
    id: p.id, accountId: p.account_id, name: p.account?.canonical_name ?? "", type: p.partner_type, isPriority: p.is_priority, region: p.region, countryCode: p.account?.country_code ?? null,
    domain: p.account?.domain ?? null, notes: p.notes, source: partnerSource({ websiteItemId: p.website_item_id, crmLinkId: p.crm_link_id }), websiteItemId: p.website_item_id,
    crm: p.crm_link ? { system: p.crm_link.crm_system, status: p.crm_link.crm_status, accountManager: p.crm_link.account_manager } : null,
    editions: eds.map((e) => ({ ...e, accounts: accounts.get(e.editionId) ?? [] })),
    next: nextEdition(eds, today()),
  };
});

export type EditionPartnerRow = { partnerId: string; accountId: string; name: string; type: PartnerType; isPriority: boolean; roles: string[]; people: Array<{ personId: string; name: string; role: string }> };

const editionPartnerSchema = z.object({ edition_id: z.uuid(), partner_id: z.uuid(), account_id: z.uuid(), partner_name: z.string(), partner_type: z.enum(PARTNER_TYPES), via: z.enum(["presence", "person"]), role: z.string(), person_id: z.uuid().nullable(), person_name: z.string().nullable(), is_priority: z.boolean() });
const EDITION_PARTNER_COLUMNS = "edition_id, partner_id, account_id, partner_name, partner_type, via, role, person_id, person_name, is_priority";

/** Priority partners first (S-local-91), then by name. */
const partnerOrder = (a: EditionPartnerRow, b: EditionPartnerRow) => Number(b.isPriority) - Number(a.isPriority) || a.name.localeCompare(b.name);

function groupPartners(rows: Array<z.infer<typeof editionPartnerSchema>>): EditionPartnerRow[] {
  const map = new Map<string, EditionPartnerRow>();
  for (const r of rows) {
    const e = map.get(r.partner_id) ?? { partnerId: r.partner_id, accountId: r.account_id, name: r.partner_name, type: r.partner_type, isPriority: r.is_priority, roles: [], people: [] };
    if (r.via === "presence" && !e.roles.includes(r.role)) e.roles.push(r.role);
    if (r.via === "person" && r.person_id && !e.people.some((p) => p.personId === r.person_id)) e.people.push({ personId: r.person_id, name: r.person_name ?? "", role: r.role });
    map.set(r.partner_id, e);
  }
  return [...map.values()].sort(partnerOrder);
}

/** Partners at many editions at once (the Events cards and calendar): edition id → partners, technology partners first. */
export async function getPartnersByEdition(editionIds: string[]): Promise<Map<string, EditionPartnerRow[]>> {
  await requireUser();
  return partnersByEditionWith(await createClient(), editionIds);
}

/** The same read with a given client (background jobs such as the events radar sign in on their own). */
export async function partnersByEditionWith(supabase: Awaited<ReturnType<typeof createClient>>, editionIds: string[]): Promise<Map<string, EditionPartnerRow[]>> {
  const out = new Map<string, EditionPartnerRow[]>();
  const ids = [...new Set(editionIds)];
  if (ids.length === 0) return out;
  // S-local-95: 100 editions a request, four chunks at a time (was one after another).
  const rows = await inChunks(
    ids,
    async (part) => {
      const { data, error } = await supabase.from("v_event_partners").select(EDITION_PARTNER_COLUMNS).in("edition_id", part).limit(MAX);
      if (error) throw new Error(`edition partners: ${error.message}`);
      return z.array(editionPartnerSchema).parse(data ?? []);
    },
    { size: 100 },
  );
  const byEdition = new Map<string, Array<z.infer<typeof editionPartnerSchema>>>();
  for (const r of rows) byEdition.set(r.edition_id, [...(byEdition.get(r.edition_id) ?? []), r]);
  for (const [id, list] of byEdition) out.set(id, groupPartners(list));
  return out;
}

/** The Partners section of an edition page: each partner at it, with its roles and people. */
export async function getEditionPartners(editionId: string): Promise<EditionPartnerRow[]> {
  return (await getPartnersByEdition([editionId])).get(editionId) ?? [];
}


export type PriorityPartnerSummary = { id: string; name: string; events: number; last: PartnerEdition | null; /** Every series it is recorded at, any edition. */ seriesIds: string[]; /** S-local-115: linked to a FlytForce company tagged Secura. */ securaCrm: boolean };

/**
 * Events › By partner: every partner on the priority list (merged accounts left out), with how many editions it is
 * recorded at and the latest one that has started. The board itself only holds the next 12 months, so a priority partner
 * whose events are all past still shows (owner, 23 Nov 2026: "i dont even see anything for these priority partners").
 */
export async function listPriorityPartners(): Promise<PriorityPartnerSummary[]> {
  await requireUser();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("partner")
    .select("id, account_id, account:account!partner_account_id_fkey(canonical_name, merged_into_id)")
    .eq("is_priority", true)
    .limit(MAX);
  if (error) throw new Error(`priority partners: ${error.message}`);
  const rows = z
    .array(z.object({ id: z.uuid(), account_id: z.uuid(), account: z.object({ canonical_name: z.string(), merged_into_id: z.uuid().nullable() }).nullable() }))
    .parse(data ?? [])
    .filter((p) => p.account && !p.account.merged_into_id);
  const events = await eventsFor(supabase, rows.map((p) => p.account_id));
  const seriesRows = await inChunks(rows.map((p) => p.account_id), async (part) => {
    const { data: sd, error: se } = await supabase.from("v_event_partners").select("account_id, series_id").in("account_id", part).limit(MAX);
    if (se) throw new Error(`priority partner series: ${se.message}`);
    return z.array(z.object({ account_id: z.uuid(), series_id: z.uuid() })).parse(sd ?? []);
  });
  const series = new Map<string, Set<string>>();
  for (const r of seriesRows) {
    const set = series.get(r.account_id) ?? new Set<string>();
    set.add(r.series_id);
    series.set(r.account_id, set);
  }
  // S-local-115 (owner, 24 Nov 2026): partners linked to a FlytForce company tagged Secura carry the same mark as accounts.
  const securaRows = await inChunks(rows.map((p) => p.account_id), async (part) => {
    const { data: cd, error: ce } = await supabase
      .from("crm_link")
      .select("account_id")
      .in("account_id", part)
      .eq("crm_system", "flytforce")
      .neq("kind", "contact")
      .ilike("pod", "secura")
      .is("gone_at", null)
      .limit(MAX);
    if (ce) throw new Error(`priority partner CRM links: ${ce.message}`);
    return z.array(z.object({ account_id: z.uuid() })).parse(cd ?? []);
  });
  const secura = new Set(securaRows.map((r) => r.account_id));
  const now = today();
  return rows
    .map((p) => {
      const eds = groupByEdition(events.filter((e) => e.accountId === p.account_id));
      const last = eds.find((e) => (e.startDate ?? (e.year ? `${e.year}-01-01` : "9999")) <= now) ?? null;
      return { id: p.id, name: p.account?.canonical_name ?? "", events: eds.length, last, seriesIds: [...(series.get(p.account_id) ?? [])], securaCrm: secura.has(p.account_id) };
    })
    .sort((a, b) => a.name.localeCompare(b.name));
}
