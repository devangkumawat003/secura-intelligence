import "server-only";
import { cache } from "react";
import { z } from "zod";
import { requireUser } from "@/shared/auth/session";
import { createClient } from "@/shared/supabase/server";
import { EDITION_STATUSES } from "../rules/vocab";

/**
 * Events (P9e, owner decision 15): which events and communities our
 * champions, leads, customers and target accounts appear at. Plain counts
 * from v_event_reach / v_community_reach (FR-EVT-7 widened), sorted by Tier 1
 * champions, then champions, leads, target accounts. Each count links to the
 * event page, which lists the people and accounts behind it.
 */
export type EventReachRow = {
  seriesId: string;
  name: string;
  website: string | null;
  next: { editionId: string; label: string; start: string | null; status: string; year: number | null } | null;
  latest: { editionId: string; label: string; start: string | null; year: number | null } | null;
  champions: number;
  tier1Champions: number;
  leads: number;
  customers: number;
  targetAccounts: number;
  people: number;
};
export type CommunityReachRow = { communityId: string; name: string; type: string | null; url: string | null; champions: number; tier1Champions: number; leads: number; customers: number; targetAccounts: number; people: number };

const reachRow = z.object({
  series_id: z.uuid(),
  name: z.string(),
  website: z.string().nullable(),
  next_edition_id: z.uuid().nullable(),
  next_label: z.string().nullable(),
  next_start: z.string().nullable(),
  next_status: z.string().nullable(),
  next_year: z.number().nullable(),
  latest_edition_id: z.uuid().nullable(),
  latest_label: z.string().nullable(),
  latest_start: z.string().nullable(),
  latest_year: z.number().nullable(),
  champions: z.number(),
  tier1_champions: z.number(),
  leads: z.number(),
  customers: z.number(),
  target_accounts: z.number(),
  people: z.number(),
});

const byReach = <T extends { tier1Champions: number; champions: number; leads: number; targetAccounts: number; name: string }>(a: T, b: T) =>
  b.tier1Champions - a.tier1Champions || b.champions - a.champions || b.leads - a.leads || b.targetAccounts - a.targetAccounts || a.name.localeCompare(b.name);

export const listEventReach = cache(async (): Promise<EventReachRow[]> => {
  await requireUser();
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("v_event_reach")
    .select("series_id, name, website, next_edition_id, next_label, next_start, next_status, next_year, latest_edition_id, latest_label, latest_start, latest_year, champions, tier1_champions, leads, customers, target_accounts, people")
    .limit(1000);
  if (error) throw new Error(`Could not load events: ${error.message}`);
  return z
    .array(reachRow)
    .parse(data ?? [])
    .map((r) => ({
      seriesId: r.series_id,
      name: r.name,
      website: r.website,
      next: r.next_edition_id ? { editionId: r.next_edition_id, label: r.next_label ?? "", start: r.next_start, status: r.next_status ?? "expected", year: r.next_year } : null,
      latest: r.latest_edition_id ? { editionId: r.latest_edition_id, label: r.latest_label ?? "", start: r.latest_start, year: r.latest_year } : null,
      champions: r.champions,
      tier1Champions: r.tier1_champions,
      leads: r.leads,
      customers: r.customers,
      targetAccounts: r.target_accounts,
      people: r.people,
    }))
    .sort(byReach);
});

export const listCommunityReach = cache(async (): Promise<CommunityReachRow[]> => {
  await requireUser();
  const supabase = await createClient();
  const { data, error } = await supabase.from("v_community_reach").select("community_id, name, community_type, url, champions, tier1_champions, leads, customers, target_accounts, people").limit(1000);
  if (error) throw new Error(`Could not load communities: ${error.message}`);
  const row = z.object({ community_id: z.uuid(), name: z.string(), community_type: z.string().nullable(), url: z.string().nullable(), champions: z.number(), tier1_champions: z.number(), leads: z.number(), customers: z.number(), target_accounts: z.number(), people: z.number() });
  return z
    .array(row)
    .parse(data ?? [])
    .map((r) => ({ communityId: r.community_id, name: r.name, type: r.community_type, url: r.url, champions: r.champions, tier1Champions: r.tier1_champions, leads: r.leads, customers: r.customers, targetAccounts: r.target_accounts, people: r.people }))
    .sort(byReach);
});

export type EventAttendee = { accountId: string; accountName: string; via: "person" | "presence"; role: string; personId: string | null; personName: string | null; tier: number | null; isChampion: boolean; hasOpenLead: boolean; isCustomer: boolean };
export type EventEditionView = { id: string; label: string; year: number | null; start: string | null; end: string | null; city: string | null; country: string | null; status: (typeof EDITION_STATUSES)[number]; url: string | null; attendees: EventAttendee[] };
export type EventPageView = { seriesId: string; name: string; website: string | null; usualMonth: number | null; usualCity: string | null; cadence: string; editions: EventEditionView[]; canEdit: boolean };

/** /events/[id]: the event, its editions (newest first) and who was or will be there. */
export async function getEventPage(seriesId: string): Promise<EventPageView | null> {
  const user = await requireUser();
  if (!z.uuid().safeParse(seriesId).success) return null;
  const supabase = await createClient();
  const [series, editions, attendees] = await Promise.all([
    supabase.from("event_series").select("id, name, website, usual_month, usual_city, cadence").eq("id", seriesId).maybeSingle(),
    supabase.from("event_edition").select("id, edition_label, year, start_date, end_date, city, country_code, status, url").eq("series_id", seriesId).order("year", { ascending: false, nullsFirst: false }).order("start_date", { ascending: false, nullsFirst: false }).limit(100),
    supabase.from("v_event_accounts").select("edition_id, account_id, account_name, via, role, person_id, person_name, tier, is_champion, has_open_lead, is_customer").eq("series_id", seriesId).limit(1000),
  ]);
  for (const r of [series, editions, attendees]) if (r.error) throw new Error(`Could not load the event: ${r.error.message}`);
  if (!series.data) return null;
  const att = z
    .array(z.object({ edition_id: z.uuid(), account_id: z.uuid(), account_name: z.string(), via: z.enum(["person", "presence"]), role: z.string(), person_id: z.uuid().nullable(), person_name: z.string().nullable(), tier: z.number().nullable(), is_champion: z.boolean(), has_open_lead: z.boolean(), is_customer: z.boolean() }))
    .parse(attendees.data ?? []);
  const ed = z
    .array(z.object({ id: z.uuid(), edition_label: z.string(), year: z.number().nullable(), start_date: z.string().nullable(), end_date: z.string().nullable(), city: z.string().nullable(), country_code: z.string().nullable(), status: z.enum(EDITION_STATUSES), url: z.string().nullable() }))
    .parse(editions.data ?? []);
  const rank = (a: EventAttendee) => (a.isChampion ? 0 : a.hasOpenLead ? 1 : a.tier === 1 || a.tier === 2 ? 2 : a.isCustomer ? 3 : 4);
  return {
    seriesId: series.data.id,
    name: series.data.name,
    website: series.data.website,
    usualMonth: series.data.usual_month,
    usualCity: series.data.usual_city,
    cadence: series.data.cadence,
    canEdit: user.tokenRole !== null,
    editions: ed.map((e) => ({
      id: e.id,
      label: e.edition_label,
      year: e.year,
      start: e.start_date,
      end: e.end_date,
      city: e.city,
      country: e.country_code,
      status: e.status,
      url: e.url,
      attendees: att
        .filter((a) => a.edition_id === e.id)
        .map((a) => ({ accountId: a.account_id, accountName: a.account_name, via: a.via, role: a.role, personId: a.person_id, personName: a.person_name, tier: a.tier, isChampion: a.is_champion, hasOpenLead: a.has_open_lead, isCustomer: a.is_customer }))
        .sort((x, y) => rank(x) - rank(y) || x.accountName.localeCompare(y.accountName)),
    })),
  };
}

/** Researcher: the events list in short lines. */
export async function summarizeEvents(limit = 20): Promise<{ summary: string; rows: EventReachRow[] }> {
  const rows = (await listEventReach()).slice(0, limit);
  const line = (r: EventReachRow) =>
    `${r.name}: ${r.champions} champions (${r.tier1Champions} Tier 1), ${r.leads} leads, ${r.customers} customers, ${r.targetAccounts} target accounts; next ${r.next ? `${r.next.label} (${r.next.status}${r.next.start ? `, ${r.next.start}` : ""})` : "not known"} [event ${r.seriesId}]`;
  return { summary: rows.length ? rows.map(line).join("\n") : "No events recorded yet.", rows };
}
