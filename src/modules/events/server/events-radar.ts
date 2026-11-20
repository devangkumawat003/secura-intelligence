import "server-only";
import { checkQuote } from "@/modules/extraction";
import { radarQueries, missingFields, nextEditionOnPage, nextEditionYear, onOfficialSite, type RadarField } from "../rules/radar";
import type { SeriesCadence } from "../rules/vocab";
import { buildEventsBoard, seriesMainWebsites, type EventRow } from "./v9-queries";
import type { Supabase } from "./v7-queries";

/**
 * Events radar, weekly (owner, 19 Nov 2026; S-local-98). For every High and Medium event in the Events lists:
 * 1. what is still missing (website, organiser, venue, dates, call for speakers, size, partners, speakers): up to
 *    `searchesPerEvent` web searches, and the best pages saved through the one save path (they wait for a reader);
 * 2. the next edition: when the series' newest edition is over or ends within 120 days and no later one is held, the
 *    event's OFFICIAL website is opened (and searched on that site only). A sentence naming the event and the next
 *    year creates the edition as Expected through the same RPCs as a person (add_mention → create_edition), with
 *    the dates when that sentence states them (set_edition_dates with the page). Nothing else creates an edition.
 * The caller supplies the tools (search, save, page text), so this module never imports the collectors.
 */

export type EventsRadarTools = {
  search(query: string, opts: { country: string | null; lang: string | null; limit: number }): Promise<Array<{ url: string; title: string | null }>>;
  save(url: string, opts: { country: string | null; language: string }): Promise<{ itemId: string | null; reason?: string }>;
  pageText(itemId: string): Promise<{ text: string; url: string } | null>;
};

export type EventsRadarOptions = {
  dry: boolean;
  maxEvents: number;
  searchesPerEvent: number;
  pagesPerSearch: number;
  today?: string;
  /** false: list what is missing but run no missing-data searches (next editions only). Default true. */
  missingData?: boolean;
};

export type EventsRadarReport = {
  events: number;
  searches: number;
  pagesSaved: number;
  missing: Array<{ title: string; fields: RadarField[] }>;
  nextEditions: Array<{ series: string; year: number; outcome: "created" | "would_create" | "not_on_site" | "no_website" | "failed"; url?: string; words?: string; detail?: string }>;
  failures: string[];
};

/** Listing sites, social networks and aggregators are never saved as an event's source. */
const NOT_A_SOURCE = /linkedin\.|facebook\.|instagram\.|x\.com|twitter\.|youtube\.|10times\.|eventbrite\.|allconferencealert|conferencealert|conferenceineurope|internationalconferencealerts|clocate\.|eventseye|showsbee|cantonfair|conferenceindex|proeventsearch/i;

const chunk = <T,>(xs: T[], n: number) => Array.from({ length: Math.ceil(xs.length / n) }, (_, i) => xs.slice(i * n, i * n + n));

export async function runEventsRadar(db: Supabase, tools: EventsRadarTools, opts: EventsRadarOptions): Promise<EventsRadarReport> {
  const today = opts.today ?? new Date().toISOString().slice(0, 10);
  const report: EventsRadarReport = { events: 0, searches: 0, pagesSaved: 0, missing: [], nextEditions: [], failures: [] };
  const board = await buildEventsBoard(db, null);
  const prio = [...board.rows, ...board.undatedRows]
    .filter((r) => (r.priority === "high" || r.priority === "medium") && !r.closedToCompanies)
    .sort((a, b) => (a.priority === b.priority ? (a.start || "9999").localeCompare(b.start || "9999") : a.priority === "high" ? -1 : 1))
    .slice(0, opts.maxEvents);
  report.events = prio.length;
  const ids = prio.map((r) => r.id);
  const seriesIds = [...new Set(prio.map((r) => r.seriesId))];

  // What each edition already has (a person's own values and research values both count).
  const own = new Map<string, { venue: boolean; organiser: boolean; cfs: boolean }>();
  const found = new Map<string, Set<string>>();
  for (const part of chunk(ids, 150)) {
    const [eds, dets] = await Promise.all([
      db.from("event_edition").select("id, venue, organiser_email, cfs_deadline, cfs_url").in("id", part).order("id"),
      db.from("v_edition_details").select("edition_id, field").in("edition_id", part).order("edition_id"),
    ]);
    if (eds.error) throw new Error(`editions: ${eds.error.message}`);
    if (dets.error) throw new Error(`event details: ${dets.error.message}`);
    for (const e of eds.data ?? []) own.set(e.id, { venue: Boolean(e.venue), organiser: Boolean(e.organiser_email), cfs: Boolean(e.cfs_deadline || e.cfs_url) });
    for (const d of dets.data ?? []) if (d.edition_id && d.field) found.set(d.edition_id, (found.get(d.edition_id) ?? new Set()).add(d.field));
  }
  const seriesInfo = new Map<string, { cadence: SeriesCadence; website: string | null; organiser: boolean; aliases: string[] }>();
  for (const part of chunk(seriesIds, 150)) {
    const { data, error } = await db.from("event_series").select("id, cadence, website, organiser_account_id, aliases").in("id", part).order("id");
    if (error) throw new Error(`series: ${error.message}`);
    for (const s of data ?? []) seriesInfo.set(s.id, { cadence: s.cadence as SeriesCadence, website: s.website, organiser: Boolean(s.organiser_account_id), aliases: s.aliases ?? [] });
  }
  const mainSites = await seriesMainWebsites(db, seriesIds);

  // 1. Missing data: search and save.
  for (const r of prio) {
    const o = own.get(r.id);
    const f = found.get(r.id) ?? new Set<string>();
    const missing = missingFields({
      website: r.url ?? mainSites.get(r.seriesId)?.url ?? null,
      organiser: Boolean(o?.organiser || seriesInfo.get(r.seriesId)?.organiser || f.has("organiser")),
      venue: Boolean(o?.venue || f.has("venue")),
      dated: Boolean(r.start),
      cfs: Boolean(o?.cfs || f.has("cfs_url") || f.has("cfs_deadline")),
      attendees: r.scale?.attendees ?? null,
      partners: r.partners.length,
      speakers: r.speakers,
    });
    if (!missing.length) continue;
    report.missing.push({ title: r.title, fields: missing });
    if (opts.dry || opts.missingData === false) continue;
    const name = r.seriesNameOriginal ?? r.seriesName;
    for (const q of radarQueries(name, r.year, missing, opts.searchesPerEvent)) {
      try {
        report.searches += 1;
        const hits = (await tools.search(q, { country: r.countryCode, lang: null, limit: 5 })).filter((h) => !NOT_A_SOURCE.test(h.url)).slice(0, opts.pagesPerSearch);
        for (const h of hits) {
          const s = await tools.save(h.url, { country: r.countryCode, language: "en" });
          if (s.itemId) report.pagesSaved += 1;
        }
      } catch (err) {
        report.failures.push(`${r.title}: ${err instanceof Error ? err.message : String(err)}`);
      }
    }
  }

  // 2. Next editions, from the official website only.
  const editionsOf = new Map<string, Array<{ year: number | null; start: string | null; end: string | null; status: string }>>();
  for (const part of chunk(seriesIds, 150)) {
    const { data, error } = await db.from("event_edition").select("series_id, year, start_date, end_date, status").in("series_id", part).order("series_id").limit(1000);
    if (error) throw new Error(`series editions: ${error.message}`);
    for (const e of data ?? []) editionsOf.set(e.series_id, [...(editionsOf.get(e.series_id) ?? []), { year: e.year, start: e.start_date, end: e.end_date, status: e.status }]);
  }
  const bySeries = new Map<string, EventRow>();
  for (const r of prio) if (!bySeries.has(r.seriesId)) bySeries.set(r.seriesId, r);
  for (const [seriesId, r] of bySeries) {
    const info = seriesInfo.get(seriesId);
    if (!info) continue;
    const year = nextEditionYear(info.cadence, editionsOf.get(seriesId) ?? [], today);
    if (!year) continue;
    const series = r.seriesNameOriginal ?? r.seriesName;
    const official = info.website ?? mainSites.get(seriesId)?.url ?? r.url;
    if (!official) {
      report.nextEditions.push({ series, year, outcome: "no_website" });
      continue;
    }
    if (opts.dry) {
      report.nextEditions.push({ series, year, outcome: "would_create", url: official, detail: "dry run: the official site is not opened" });
      continue;
    }
    try {
      const names = [...new Set([series, r.seriesName, ...info.aliases].filter(Boolean))];
      const pages: string[] = [official];
      let host = "";
      try {
        host = new URL(official).hostname.replace(/^www\./, "");
      } catch {
        host = "";
      }
      if (host) {
        report.searches += 1;
        const hits = await tools.search(`site:${host} "${series}" ${year}`, { country: r.countryCode, lang: null, limit: 5 });
        for (const h of hits) if (onOfficialSite(h.url, official) && !pages.includes(h.url)) pages.push(h.url);
      }
      let hit: { itemId: string; url: string; text: string; on: NonNullable<ReturnType<typeof nextEditionOnPage>> } | null = null;
      for (const url of pages.slice(0, 4)) {
        const s = await tools.save(url, { country: r.countryCode, language: "en" });
        if (!s.itemId) continue;
        report.pagesSaved += 1;
        const page = await tools.pageText(s.itemId);
        if (!page || !onOfficialSite(page.url, official)) continue;
        const on = nextEditionOnPage(page.text, names, year);
        if (on) {
          hit = { itemId: s.itemId, url: page.url, text: page.text, on };
          break;
        }
      }
      if (!hit) {
        report.nextEditions.push({ series, year, outcome: "not_on_site", url: official });
        continue;
      }
      // The city is never copied from an earlier edition (editions move: APCO Canada 2026 Halifax, 2027 Vancouver).
      const created = await createNextEdition(db, { seriesId, year, itemId: hit.itemId, text: hit.text, name: hit.on.name, start: hit.on.start, end: hit.on.end, city: null, country: r.countryCode });
      report.nextEditions.push(created.ok ? { series, year, outcome: "created", url: hit.url, words: hit.on.words } : { series, year, outcome: "failed", url: hit.url, detail: created.message });
    } catch (err) {
      report.nextEditions.push({ series, year, outcome: "failed", detail: err instanceof Error ? err.message : String(err) });
    }
  }
  return report;
}

/** add_mention (the name on the page) → create_edition (Expected) → set_edition_dates when the sentence states them. */
async function createNextEdition(
  db: Supabase,
  x: { seriesId: string; year: number; itemId: string; text: string; name: string; start: string | null; end: string | null; city: string | null; country: string | null },
): Promise<{ ok: true; editionId: string } | { ok: false; message: string }> {
  const { data: same, error: sameErr } = await db.from("event_edition").select("id").eq("series_id", x.seriesId).eq("year", x.year).limit(1);
  if (sameErr) return { ok: false, message: sameErr.message };
  if (same?.length) return { ok: false, message: "an edition of that year already exists" };
  const q = checkQuote({ pageText: x.text, quote: x.name });
  if (!q.found) return { ok: false, message: "the name is not on the saved page" };
  const raw = x.text.slice(q.start, q.end);
  const m = await db.rpc("add_mention", { p_entity_kind: "event", p_raw_text: raw, p_source_item_id: x.itemId, p_context: { year: x.year, source: "events_radar" } });
  const mention = m.data?.[0];
  if (m.error || !mention) return { ok: false, message: m.error?.message ?? "no mention" };
  const c = await db.rpc("create_edition", {
    p_series_id: x.seriesId,
    p_edition_label: String(x.year),
    p_year: x.year,
    p_city: x.city ?? undefined,
    p_country_code: x.country ?? undefined,
    p_mention_id: mention.mention_id,
  });
  if (c.error || !c.data) return { ok: false, message: c.error?.message ?? "no edition" };
  const editionId = c.data as string;
  if (x.start) {
    const d = await db.rpc("set_edition_dates", { p_edition_id: editionId, p_start: x.start, p_end: x.end ?? undefined, p_source_item_id: x.itemId } as never);
    if (d.error) return { ok: true, editionId }; // the edition stands; the dates wait for a person
  }
  return { ok: true, editionId };
}
