import "server-only";
import type { Segment } from "@/shared/segment";
import { cache } from "react";
import { z } from "zod";
import { listAppUsers } from "@/modules/admin/server";
import { CONFIDENCE_LABELS, factSentence, type ClaimType, CLAIM_TYPES } from "@/modules/claims";
import { requireUser } from "@/shared/auth/session";
import { createClient } from "@/shared/supabase/server";
import { editionTitle } from "@/modules/events";
import { englishNames } from "@/modules/events/server";
import { countContactViews, safeSearch, type ContactStatusFilter, type ContactView } from "../rules/contacts";
import { CONTACT_EMAIL_STATES, CONTACT_STATUS_ORIGINS, CONTACT_STATUSES, type ContactEmailState, type ContactStatus, type ContactStatusOrigin } from "../rules/vocab";

// Contacts list and record (rule 9.6, S-local-33, boards V7_Contacts /
// V7_Contact / V7_ContactActivity / V7_ContactHistory). Reads `v_contact_list`
// (security invoker: RLS of the tables applies) plus the person's facts,
// appearances, warm paths and audit rows. Every function checks the session
// and Zod-parses rows. Lists: 50 a page, ≤ 1,000 rows a request.

const LIST_COLUMNS =
  "person_id, full_name, account_id, account_name, country_code, agency_type, tier, owner_user_id, champion_id, contact_status, contact_status_origin, contact_status_set_by, contact_status_set_at, ai_proposed_status, ai_answer_id, employment_id, title, title_native, role_last_confirmed, is_former, email_state, next_edition_id, next_event_name, next_event_date, next_series_id";

const statusSchema = z.enum(CONTACT_STATUSES).nullable().catch(null);
/** contact_list_summary() (S-local-95): quick-view groups and the Account filter options. */
const summarySchema = z.object({
  groups: z.array(z.object({ contact_status: statusSchema, tier: z.number().int().nullable(), n: z.coerce.number().int().min(0) })),
  accounts: z.array(z.object({ id: z.uuid(), name: z.string() })),
});
const rowSchema = z.object({
  person_id: z.uuid(),
  full_name: z.string(),
  account_id: z.uuid(),
  account_name: z.string(),
  country_code: z.string().nullable(),
  agency_type: z.string().nullable(),
  tier: z.number().int().nullable(),
  owner_user_id: z.uuid().nullable(),
  champion_id: z.uuid().nullable(),
  contact_status: statusSchema,
  contact_status_origin: z.enum(CONTACT_STATUS_ORIGINS).nullable().catch(null),
  contact_status_set_by: z.uuid().nullable(),
  contact_status_set_at: z.string().nullable(),
  ai_proposed_status: statusSchema,
  ai_answer_id: z.uuid().nullable(),
  employment_id: z.uuid().nullable(),
  title: z.string().nullable(),
  title_native: z.string().nullable(),
  role_last_confirmed: z.string().nullable(),
  is_former: z.boolean().nullable(),
  email_state: z.enum(CONTACT_EMAIL_STATES).catch("not_found"),
  next_edition_id: z.uuid().nullable(),
  next_event_name: z.string().nullable(),
  next_event_date: z.string().nullable(),
  next_series_id: z.uuid().nullable(),
});

export type ContactRow = {
  personId: string;
  name: string;
  accountId: string;
  accountName: string;
  countryCode: string | null;
  agencyType: string | null;
  tier: number | null;
  championId: string | null;
  status: ContactStatus | null;
  origin: ContactStatusOrigin | null;
  setBy: string | null;
  setAt: string | null;
  aiProposed: ContactStatus | null;
  aiAnswerId: string | null;
  title: string | null;
  roleLastConfirmed: string | null;
  former: boolean;
  emailState: ContactEmailState;
  nextEvent: { editionId: string; seriesId: string | null; name: string; date: string | null } | null;
};

function toRow(r: z.infer<typeof rowSchema>): ContactRow {
  return {
    personId: r.person_id,
    name: r.full_name,
    accountId: r.account_id,
    accountName: r.account_name,
    countryCode: r.country_code,
    agencyType: r.agency_type,
    tier: r.tier,
    championId: r.champion_id,
    status: r.contact_status,
    origin: r.contact_status_origin,
    setBy: r.contact_status_set_by,
    setAt: r.contact_status_set_at,
    aiProposed: r.ai_proposed_status,
    aiAnswerId: r.ai_answer_id,
    title: r.title ?? r.title_native,
    roleLastConfirmed: r.role_last_confirmed,
    former: r.is_former ?? false,
    emailState: r.email_state,
    nextEvent: r.next_edition_id ? { editionId: r.next_edition_id, seriesId: r.next_series_id, name: r.next_event_name ?? "", date: r.next_event_date } : null,
  };
}

export type ContactListQuery = {
  scopeCountry: string | null;
  view: ContactView;
  country: string;
  accountId: string;
  status: ContactStatusFilter;
  q: string;
  offset: number;
  limit: number;
  /** S-local-107: dfr | ssp, null = All (owner, 20 Nov 2026). */
  segment?: Segment | null;
};

export type ContactListResult = {
  rows: ContactRow[];
  total: number;
  counts: Record<ContactView, number>;
  accountOptions: Array<{ value: string; label: string }>;
};

/** `/contacts`: one page of contacts, the quick view counts and the Account options, in the scope country. */
export async function listContacts(q: ContactListQuery): Promise<ContactListResult> {
  await requireUser();
  const supabase = await createClient();
  const country = q.scopeCountry ?? (/^[A-Z]{2}$/.test(q.country) ? q.country : null);

  let page = supabase.from("v_contact_list").select(LIST_COLUMNS, { count: "exact" });
  if (country) page = page.eq("country_code", country);
  if (q.segment) page = page.eq("segment", q.segment);
  if (q.view === "tier12") page = page.in("tier", [1, 2]);
  if (q.view === "champions") page = page.eq("contact_status", "champion");
  if (q.view === "decision_makers") page = page.eq("contact_status", "decision_maker");
  if (q.accountId && z.uuid().safeParse(q.accountId).success) page = page.eq("account_id", q.accountId);
  if (q.status === "none") page = page.is("contact_status", null);
  else if (q.status) page = page.eq("contact_status", q.status);
  const text = safeSearch(q.q);
  if (text) page = page.or(`full_name.ilike.*${text}*,account_name.ilike.*${text}*,title.ilike.*${text}*`);
  // S-local-95: the quick-view counts and Account options come from one grouped read, in parallel with the page
  // (before: every contact in scope, 1,000 rows a request one after another, then the page).
  const [{ data, error, count }, summary] = await Promise.all([
    page
      .order("contact_status", { ascending: true, nullsFirst: false })
      .order("full_name")
      .order("account_id")
      .range(q.offset, q.offset + q.limit - 1),
    supabase.rpc("contact_list_summary", { p_country: country ?? undefined, p_segment: q.segment ?? undefined }),
  ]);
  if (summary.error) throw new Error(`Could not count contacts: ${summary.error.message}`);
  const sum = summarySchema.parse(summary.data);
  const counts = countContactViews(sum.groups.map((g) => ({ contactStatus: g.contact_status, tier: g.tier, n: g.n })));
  const accountOptions = sum.accounts.map((a) => ({ value: a.id, label: a.name })).sort((a, b) => a.label.localeCompare(b.label));
  if (error) throw new Error(`Could not load contacts: ${error.message}`);
  return { rows: z.array(rowSchema).parse(data).map(toRow), total: count ?? 0, counts, accountOptions };
}

/** Contacts of one account (account page › Contacts tab, board V7_AccContacts). */
export const listAccountContacts = cache(async (accountId: string): Promise<ContactRow[]> => {
  await requireUser();
  if (!z.uuid().safeParse(accountId).success) return [];
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("v_contact_list")
    .select(LIST_COLUMNS)
    .eq("account_id", accountId)
    .order("contact_status", { ascending: true, nullsFirst: false })
    .order("full_name")
    .limit(500);
  if (error) throw new Error(`Could not load contacts: ${error.message}`);
  return z.array(rowSchema).parse(data).map(toRow);
});

/** Every account row of one person (a person may be a contact at more than one account). */
export const getContactRows = cache(async (personId: string): Promise<ContactRow[]> => {
  await requireUser();
  const supabase = await createClient();
  const { data, error } = await supabase.from("v_contact_list").select(LIST_COLUMNS).eq("person_id", personId).limit(50);
  if (error) throw new Error(`Could not load this contact: ${error.message}`);
  const rows = z.array(rowSchema).parse(data).map(toRow);
  // Current job first, then a set status, then the most recently confirmed role.
  return rows.sort(
    (a, b) =>
      Number(a.former) - Number(b.former) ||
      Number(b.status !== null) - Number(a.status !== null) ||
      (b.roleLastConfirmed ?? "").localeCompare(a.roleLastConfirmed ?? ""),
  );
});

/** Other contacts at the same account (record rail "Colleagues"). */
export async function listColleagues(accountId: string, personId: string): Promise<Array<{ personId: string; name: string; title: string | null }>> {
  await requireUser();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("v_contact_list")
    .select("person_id, full_name, title, contact_status, is_former")
    .eq("account_id", accountId)
    .neq("person_id", personId)
    .order("contact_status", { ascending: true, nullsFirst: false })
    .order("full_name")
    .limit(6);
  if (error) throw new Error(`Could not load colleagues: ${error.message}`);
  return z
    .array(z.object({ person_id: z.uuid(), full_name: z.string(), title: z.string().nullable() }).loose())
    .parse(data)
    .map((r) => ({ personId: r.person_id, name: r.full_name, title: r.title }));
}

/* ---------------- facts with their first quote ---------------- */

export type ContactFact = {
  id: string;
  claimType: string;
  sentence: string;
  confidence: (typeof CONFIDENCE_LABELS)[number];
  setByHand: boolean;
  eventDate: string | null;
  seenDate: string | null;
  /** Newest supporting page's publish date: the date a job check from this fact records (S-local-61). */
  pageDate: string | null;
  quote: string | null;
  quoteEnglish: string | null;
  sourceLabel: string | null;
  sourceUrl: string | null;
  sources: number;
  accountId: string | null;
};

const isClaimType = (t: string): t is ClaimType => (CLAIM_TYPES as readonly string[]).includes(t);
const hostOf = (url: string | null) => {
  if (!url) return null;
  try {
    return new URL(url).hostname.replace(/^www\./, "");
  } catch {
    return null;
  }
};

/** Live facts about the person, newest first, each with its first supporting quote and source. */
export const getContactFacts = cache(async (personId: string, personName: string): Promise<ContactFact[]> => {
  await requireUser();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("claim")
    .select(
      "id, claim_type, value, stage, event_date, date_precision, confidence, confidence_override, subject_account_id, created_at, account:account!claim_subject_account_id_fkey(canonical_name), claim_evidence(quote, quote_translation, stance, source_item(url, title, publisher, publish_date, fetched_at))",
    )
    .eq("subject_person_id", personId)
    .neq("status", "archived")
    .order("event_date", { ascending: false, nullsFirst: false })
    .order("created_at", { ascending: false })
    .limit(200);
  if (error) throw new Error(`Could not load facts about this person: ${error.message}`);
  const rows = z
    .array(
      z.object({
        id: z.uuid(),
        claim_type: z.string(),
        value: z.unknown(),
        stage: z.string().nullable(),
        event_date: z.string().nullable(),
        date_precision: z.enum(["day", "month", "year"]).nullable().catch(null),
        confidence: z.enum(CONFIDENCE_LABELS),
        confidence_override: z.enum(CONFIDENCE_LABELS).nullable(),
        subject_account_id: z.uuid().nullable(),
        account: z.object({ canonical_name: z.string() }).nullable(),
        claim_evidence: z.array(
          z.object({
            quote: z.string().nullable(),
            quote_translation: z.string().nullable(),
            stance: z.string(),
            source_item: z
              .object({ url: z.string(), title: z.string().nullable(), publisher: z.string().nullable(), publish_date: z.string().nullable(), fetched_at: z.string().nullable() })
              .nullable(),
          }),
        ),
      }),
    )
    .parse(data);
  return rows.map((c) => {
    const value = z.record(z.string(), z.unknown()).catch({}).parse(c.value ?? {});
    const support = c.claim_evidence.filter((e) => e.stance === "supports");
    const first = support[0] ?? c.claim_evidence[0] ?? null;
    const src = first?.source_item ?? null;
    const seen = support
      .map((e) => e.source_item?.publish_date ?? e.source_item?.fetched_at?.slice(0, 10) ?? null)
      .filter((d): d is string => !!d)
      .sort()[0];
    const host = hostOf(src?.url ?? null);
    return {
      id: c.id,
      claimType: c.claim_type,
      sentence: isClaimType(c.claim_type)
        ? factSentence({
            claimType: c.claim_type,
            accountName: c.account?.canonical_name ?? null,
            personName,
            stage: (c.stage as never) ?? null,
            eventDate: c.event_date,
            datePrecision: c.date_precision,
            value,
          })
        : `A fact about ${personName}.`,
      confidence: c.confidence_override ?? c.confidence,
      setByHand: c.confidence_override !== null,
      eventDate: c.event_date,
      seenDate: seen ?? null,
      pageDate: support.map((e) => e.source_item?.publish_date ?? null).filter((d): d is string => !!d).sort().at(-1) ?? c.event_date,
      quote: first?.quote ?? null,
      quoteEnglish: first?.quote_translation ?? null,
      sourceLabel: src ? (src.publisher && src.publisher !== host ? `${src.publisher}${host ? ` (${host})` : ""}` : (host ?? src.publisher ?? src.title)) : null,
      sourceUrl: src?.url && !src.url.startsWith("secura://") ? src.url : null,
      sources: new Set(support.map((e) => e.source_item?.url).filter(Boolean)).size,
      accountId: c.subject_account_id,
    };
  });
});

/* ---------------- event appearances ---------------- */

export type ContactAppearance = {
  id: string;
  editionId: string;
  seriesId: string | null;
  eventName: string;
  role: string;
  topic: string | null;
  date: string | null;
  upcoming: boolean;
  /** S-local-63: written by research and not yet kept or undone; its page and words. Undone rows are left out. */
  pending: boolean;
  sourceItemId: string | null;
  words: string | null;
};

export const getContactAppearances = cache(async (personId: string): Promise<ContactAppearance[]> => {
  await requireUser();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("event_appearance")
    .select("id, role, topic, source_item_id, words, review_status, edition:event_edition(id, edition_label, year, start_date, end_date, series:event_series(id, name))")
    .eq("person_id", personId)
    .neq("review_status", "undone")
    .limit(100);
  if (error) throw new Error(`Could not load event appearances: ${error.message}`);
  const today = new Date().toISOString().slice(0, 10);
  const rows = z
    .array(
      z.object({
        id: z.uuid(),
        role: z.string(),
        topic: z.string().nullable(),
        source_item_id: z.uuid().nullable(),
        words: z.string().nullable(),
        review_status: z.string(),
        edition: z.object({
          id: z.uuid(),
          edition_label: z.string().nullable(),
          year: z.number().nullable(),
          start_date: z.string().nullable(),
          end_date: z.string().nullable(),
          series: z.object({ id: z.uuid(), name: z.string() }).nullable(),
        }),
      }),
    )
    .parse(data);
  // Owner, 19 Nov 2026: English event names always (events' S-local-70 cache).
  const en = await englishNames(rows.map((a) => a.edition.series?.name ?? "").filter(Boolean));
  return rows
    .map((a) => ({
      id: a.id,
      editionId: a.edition.id,
      seriesId: a.edition.series?.id ?? null,
      eventName: a.edition.series
        ? editionTitle(en.get(a.edition.series.name) ?? a.edition.series.name, a.edition.edition_label ?? (a.edition.year ? String(a.edition.year) : ""), a.edition.series.name)
        : (a.edition.edition_label ?? ""),
      role: a.role,
      topic: a.topic,
      date: a.edition.start_date,
      upcoming: (a.edition.end_date ?? a.edition.start_date ?? "") >= today,
      pending: a.review_status === "pending",
      sourceItemId: a.source_item_id,
      words: a.words,
    }))
    .sort((x, y) => (y.date ?? "").localeCompare(x.date ?? ""));
});

/* ---------------- warm paths to this person ---------------- */

export type ContactWarmPath = { id: string; words: string | null; linkType: string; status: string; firstSeen: string };

export const getContactWarmPaths = cache(async (personId: string): Promise<ContactWarmPath[]> => {
  await requireUser();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("warm_path")
    .select("id, words, link_type, status, first_seen_at")
    .eq("target_person_id", personId)
    .order("first_seen_at", { ascending: false })
    .limit(50);
  if (error) throw new Error(`Could not load warm introductions: ${error.message}`);
  return z
    .array(z.object({ id: z.uuid(), words: z.string().nullable(), link_type: z.string(), status: z.string(), first_seen_at: z.string() }))
    .parse(data)
    .map((w) => ({ id: w.id, words: w.words, linkType: w.link_type, status: w.status, firstSeen: w.first_seen_at }));
});

/* ---------------- history (audit_log) ---------------- */

export type ContactHistoryRow = { id: string; at: string; who: string | null; source: string; table: string; field: string | null; from: unknown; to: unknown; reason: string | null };

/** audit_log rows for the person, their contact rows, jobs and emails, newest first (approver/admin can read audit_log). */
export const getContactHistory = cache(async (personId: string): Promise<{ rows: ContactHistoryRow[]; canRead: boolean }> => {
  const user = await requireUser();
  const supabase = await createClient();
  const canRead = user.tokenRole === "approver" || user.tokenRole === "admin";
  const [champs, jobs, emails] = await Promise.all([
    supabase.from("champion").select("id").eq("person_id", personId).limit(50),
    supabase.from("employment").select("id").eq("person_id", personId).limit(100),
    supabase.from("person_email").select("id").eq("person_id", personId).limit(50),
  ]);
  const ids = [personId, ...(champs.data ?? []).map((r) => r.id), ...(jobs.data ?? []).map((r) => r.id), ...(emails.data ?? []).map((r) => r.id)];
  const [{ data, error }, users] = await Promise.all([
    supabase.from("audit_log").select("id, at, actor_user_id, actor_source, entity_table, field, old_value, new_value, reason").in("entity_id", ids).order("at", { ascending: false }).limit(200),
    listAppUsers(),
  ]);
  if (error) throw new Error(`Could not load history: ${error.message}`);
  const nameOf = (id: string | null) => (id ? (users.find((u) => u.id === id)?.display_name ?? users.find((u) => u.id === id)?.email ?? null) : null);
  const rows = z
    .array(
      z.object({
        id: z.string(),
        at: z.string(),
        actor_user_id: z.uuid().nullable(),
        actor_source: z.string(),
        entity_table: z.string(),
        field: z.string().nullable(),
        old_value: z.unknown(),
        new_value: z.unknown(),
        reason: z.string().nullable(),
      }),
    )
    .parse(data ?? [])
    .map((r) => ({ id: r.id, at: r.at, who: nameOf(r.actor_user_id), source: r.actor_source, table: r.entity_table, field: r.field, from: r.old_value, to: r.new_value, reason: r.reason }));
  return { rows, canRead };
});

/** Display name of a user id ("Set by hand by X"). */
export async function userName(id: string | null): Promise<string | null> {
  if (!id) return null;
  const users = await listAppUsers();
  const u = users.find((x) => x.id === id);
  return u ? (u.display_name ?? u.email) : null;
}
