import { datesIn, siteOf } from "./details";
import type { SeriesCadence } from "./vocab";

/**
 * Events radar (owner, 19 Nov 2026: "each week it does the research automatically for each priority event (High and
 * Medium) … finds the data that is missing, or checks if a new edition is about to come"; next editions "create them
 * as expected but should be fetched from the event's official website"). Pure rules, tested.
 */

export const RADAR_FIELDS = ["website", "organiser", "venue", "dates", "cfs", "size", "partners", "speakers"] as const;
export type RadarField = (typeof RADAR_FIELDS)[number];

export type RadarEditionFacts = {
  website: string | null;
  organiser: boolean;
  venue: boolean;
  dated: boolean;
  cfs: boolean;
  attendees: number | null;
  partners: number;
  speakers: number;
};

/** What the radar still has to find for one edition. */
export function missingFields(f: RadarEditionFacts): RadarField[] {
  const out: RadarField[] = [];
  if (!f.website) out.push("website");
  if (!f.organiser) out.push("organiser");
  if (!f.venue) out.push("venue");
  if (!f.dated) out.push("dates");
  if (!f.cfs) out.push("cfs");
  if (!f.attendees) out.push("size");
  if (f.partners === 0) out.push("partners");
  if (f.speakers === 0) out.push("speakers");
  return out;
}

/** Search words per missing field (English; the event's own name carries its language). */
const FIELD_WORDS: Record<RadarField, string> = {
  website: "official website",
  organiser: "organiser",
  venue: "venue",
  dates: "dates",
  cfs: "call for speakers",
  size: "visitors exhibitors",
  partners: "exhibitors",
  speakers: "speakers programme",
};

/** At most `limit` searches for one edition: the name and year with the words of the fields still missing. */
export function radarQueries(name: string, year: number | null, missing: readonly RadarField[], limit = 3): string[] {
  const base = `"${name}"${year ? ` ${year}` : ""}`;
  const order: RadarField[] = ["dates", "website", "size", "partners", "speakers", "cfs", "venue", "organiser"];
  const wanted = order.filter((f) => missing.includes(f));
  const out: string[] = [];
  // The website and dates usually sit on the same home page: one search covers both.
  if (wanted.includes("website") || wanted.includes("dates")) out.push(`${base} ${FIELD_WORDS.website}`);
  for (const f of wanted) {
    if (f === "website" || f === "dates") continue;
    out.push(`${base} ${FIELD_WORDS[f]}`);
    if (out.length >= limit) break;
  }
  return out.slice(0, limit);
}

export type SeriesEdition = { year: number | null; start: string | null; end: string | null; status: string };

/**
 * The year of the next edition to look for, or null. Only when the series' newest edition is over or ends within
 * `soonDays`, and no later edition is held yet. Annual → +1, biennial → +2; irregular and one-off series are skipped.
 */
export function nextEditionYear(cadence: SeriesCadence, editions: readonly SeriesEdition[], today: string, soonDays = 120): number | null {
  if (cadence !== "annual" && cadence !== "biennial") return null;
  const thisYear = Number(today.slice(0, 4));
  const yearOf = (e: SeriesEdition) => e.year ?? (e.start ? Number(e.start.slice(0, 4)) : null);
  const years = editions.map(yearOf).filter((y): y is number => y !== null);
  if (!years.length) return null;
  const latestYear = Math.max(...years);
  const latest = editions.filter((e) => yearOf(e) === latestYear);
  const ended = latest.some((e) => e.status === "past" || ((e.end ?? e.start) !== null && (e.end ?? e.start)! < today));
  // An edition of the latest year still to come, with no date and no Past mark, is the next edition already.
  const soon = latest.some((e) => {
    const end = e.end ?? e.start;
    if (!end) return false;
    return (Date.parse(end) - Date.parse(today)) / 86_400_000 <= soonDays;
  });
  if (!ended && !soon) return null;
  const target = latestYear + (cadence === "biennial" ? 2 : 1);
  return target <= thisYear + 2 ? target : null;
}

const fold = (s: string) => s.normalize("NFKD").replace(/\p{M}/gu, "").toLowerCase().replace(/\s+/g, " ").trim();

/** Only the event's own website counts for a next edition (owner): the page's site is the series website's site. */
export function onOfficialSite(pageUrl: string, officialUrl: string | null): boolean {
  if (!officialUrl) return false;
  const a = siteOf(pageUrl);
  const b = siteOf(officialUrl);
  return Boolean(a && b && (a === b || a.endsWith(`.${b}`) || b.endsWith(`.${a}`)));
}

export type NextEditionOnPage = { words: string; name: string; start: string | null; end: string | null };

/**
 * The next edition on a saved official page: the first sentence (≤ 300 characters) that names the event (any of its
 * names) and the target year. Its dates are the full dates in that sentence that fall in the target year.
 */
export function nextEditionOnPage(text: string, names: readonly string[], year: number): NextEditionOnPage | null {
  const sentences = text.split(/(?<=[.!?])\s+|\n+/).map((s) => s.replace(/\s+/g, " ").trim()).filter(Boolean);
  const wanted = names.map((n) => ({ raw: n, f: fold(n) })).filter((n) => n.f.length >= 3);
  for (const s of sentences) {
    if (s.length > 300 || !new RegExp(`\\b${year}\\b`).test(s)) continue;
    const fs = fold(s);
    const hit = wanted.find((n) => fs.includes(n.f));
    if (!hit) continue;
    const days = datesIn(s).filter((d) => d.startsWith(String(year))).sort();
    return { words: s, name: hit.raw, start: days[0] ?? null, end: days.length > 1 ? (days[days.length - 1] ?? null) : null };
  }
  return null;
}
