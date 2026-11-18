import { VENDOR_WORDS, DOCK_ONLY_AIRCRAFT, agencyWordsFor, countryOnlyAgencyWords, keywordsFor, languageFor, type LanguageKeywords } from "./keywords";

/**
 * The account-watch query template (docs/design/collectors.md › Account
 * watch): the agency's names × native drone words × dock words × vendor
 * words, in the agency's language and country. Pure; table-tested.
 */
export type FeedQuery = { query: string; language: string; country: string | null };

export type WatchInput = {
  /** Canonical name first, then aliases in the agency's language (deduped, trimmed). */
  names: string[];
  country: string | null;
  language: string | null;
  /** The agency's website domain, for a site: query. */
  domain: string | null;
  keywordOverride?: Partial<Record<string, Partial<LanguageKeywords>>> | null;
};

const quote = (s: string) => `"${s.replace(/"/g, "").trim()}"`;
const or = (words: readonly string[]) => (words.length === 1 ? quoteIfSpaced(words[0] ?? "") : `(${words.map(quoteIfSpaced).join(" OR ")})`);
const quoteIfSpaced = (w: string) => (/\s/.test(w) ? quote(w) : w);

/**
 * Google matches a quoted phrase exactly, so "drone station" never finds a story that only says "drone stations"
 * (Dock Radar D186, recall audit 16 Nov 2026: "drone dock" missed "200 drone docks"). A quoted English dock phrase gets
 * its plural in the same OR group: one query, not one more. Only English: other languages' lists already carry the
 * plural forms seen on saved pages (principle 7, never machine-made), and single words are not quoted, so Google
 * already matches their plurals. The plural is the last word's, for the nouns our English dock phrases end in.
 */
const PLURAL_LAST_WORD: Record<string, string> = { station: "stations", dock: "docks", box: "boxes", hub: "hubs", site: "sites", drone: "drones", responder: "responders", hangar: "hangars", port: "ports", nest: "nests" };

export function pluralPhrase(phrase: string, language: string): string | null {
  if (language !== "en" || !/\s/.test(phrase.trim())) return null;
  // "drone in a box": the plural is a different phrase ("drones in a box"), already in the list.
  if (/\b(?:a|an|the)\b/i.test(phrase)) return null;
  // "drone as first responder" → "drones as first responders" (both nouns).
  const dfr = /^(drone)( as .*\s)(responder)$/i.exec(phrase.trim());
  if (dfr) return `${dfr[1]}s${dfr[2]}${dfr[3]}s`;
  const m = /^(.*\s)(\S+)$/.exec(phrase.trim());
  const last = m?.[2];
  const plural = last ? PLURAL_LAST_WORD[last.toLowerCase()] : undefined;
  if (!m || !last || !plural) return null;
  const cased = last === last.toUpperCase() ? plural.toUpperCase() : last[0] === last[0]?.toUpperCase() ? plural[0]?.toUpperCase() + plural.slice(1) : plural;
  return `${m[1]}${cased}`;
}

/** The dock words with each quoted English phrase followed by its plural (deduped, order kept). */
export function withPlurals(words: readonly string[], language: string): string[] {
  const out: string[] = [];
  const seen = new Set<string>();
  const add = (w: string) => {
    if (seen.has(w.toLowerCase())) return;
    seen.add(w.toLowerCase());
    out.push(w);
  };
  for (const w of words) {
    add(w);
    const p = pluralPhrase(w, language);
    if (p) add(p);
  }
  return out;
}

/**
 * Up to three names: canonical + the two shortest distinct aliases (short names match headlines). A register number
 * in brackets is dropped ("Police zone Brasschaat (5352)" → "Police zone Brasschaat"): no article writes it, and the
 * quoted name then found nothing (3 Nov 2026).
 */
export function pickNames(names: string[]): string[] {
  const seen = new Set<string>();
  const clean = names.map((n) => n.replace(/\s*\(\d{2,6}\)\s*$/, "").trim()).filter((n) => n.length >= 3 && !seen.has(n.toLowerCase()) && seen.add(n.toLowerCase()));
  const [first, ...rest] = clean;
  if (!first) return [];
  return [first, ...rest.sort((a, b) => a.length - b.length).slice(0, 2)];
}

/**
 * The place an agency is named after, without the agency words ("Police Locale Namur Capitale" → "Namur Capitale",
 * "Hulpverleningszone Westhoek" → "Westhoek"). Journalists write "police de Namur", never the official name (3 Nov 2026).
 */
export function placeOf(name: string): string {
  return name
    .replace(/\s*\(\d{2,6}\)\s*$/, "")
    .replace(/^(police zone|police locale|zone de police( de| d'| des| du)?|lokale politie|politiezone|polizeizone|zone de secours( de| du| des)?|hulpverleningszone|brandweerzone|brandweer( zone)?|hilfeleistungszone( der)?|fire and rescue zone)\s+/i, "")
    .trim();
}

export function accountWatchQueries(input: WatchInput): FeedQuery[] {
  const language = languageFor(input.country, input.language);
  const kw = keywordsFor(language, input.keywordOverride);
  const names = pickNames(input.names);
  const country = input.country ? input.country.toUpperCase() : null;
  const out: FeedQuery[] = [];
  const drone = kw.drone.slice(0, 3);
  const dock = withPlurals(kw.dock.slice(0, 3), language);
  for (const name of names) {
    // 1. name × drone words × dock words (the hook)
    out.push({ query: `${quote(name)} ${or(drone)} ${or(dock)}`, language, country });
    // 1b. name × drone words: most articles about an agency's drones never use a dock word (3 Nov 2026)
    out.push({ query: `${quote(name)} ${or(drone)}`, language, country });
    // 2. name × vendor words
    out.push({ query: `${quote(name)} ${or(VENDOR_WORDS.slice(0, 3))}`, language, country });
  }
  // 2b. place × agency word × drone words, unquoted (how the press writes it)
  const place = input.names.map(placeOf).find((p) => p && p.length >= 3 && !names.map((n) => n.toLowerCase()).includes(p.toLowerCase()));
  if (place) for (const agency of kw.agency.slice(0, 2)) out.push({ query: `${place} ${agency} ${or(drone)}`, language, country });
  // 3. the agency's own site
  if (input.domain) out.push({ query: `site:${input.domain} ${or(drone.slice(0, 2))}`, language, country });
  return dedupe(out);
}

/** A topic feed: native drone + dock + agency words for one language and country (finds agencies we don't know). */
export function topicQueries(language: string, country: string | null, override?: WatchInput["keywordOverride"]): FeedQuery[] {
  const kw = keywordsFor(language, override);
  const c = country ? country.toUpperCase() : null;
  return dedupe([
    { query: `${or(kw.drone.slice(0, 2))} ${or(withPlurals(kw.dock.slice(0, 3), language))} ${or(kw.agency.slice(0, 3))}`, language, country: c },
    { query: `${or(kw.agency.slice(0, 2))} ${or(VENDOR_WORDS.slice(0, 3))}`, language, country: c },
  ]);
}

function dedupe(list: FeedQuery[]): FeedQuery[] {
  const seen = new Set<string>();
  return list.filter((q) => {
    const k = `${q.query}|${q.language}|${q.country ?? ""}`;
    if (seen.has(k)) return false;
    seen.add(k);
    return true;
  });
}

/**
 * The web-search watch (owner decision 20, the radar's Firecrawl lane): the agency's own site first (its press page,
 * council papers), then its name with a drone word and with a dock word. Fewer, broader searches than the news watch:
 * each one costs credits.
 */
export function siteWatchQueries(input: WatchInput): FeedQuery[] {
  const language = languageFor(input.country, input.language);
  const kw = keywordsFor(language, input.keywordOverride);
  const [name] = pickNames(input.names);
  const country = input.country ? input.country.toUpperCase() : null;
  const out: FeedQuery[] = [];
  if (input.domain) out.push({ query: `site:${input.domain} ${or(kw.drone.slice(0, 2))}`, language, country });
  if (name) {
    if (kw.drone[0]) out.push({ query: `${quote(name)} ${quoteIfSpaced(kw.drone[0])}`, language, country });
    if (kw.dock[0]) out.push({ query: `${quote(name)} ${quoteIfSpaced(kw.dock[0])}`, language, country });
  }
  return dedupe(out);
}

/** `n` items of `list`, a different window each `day` (wraps around), so a long list is covered over a few days. Pure. */
export function rotate<T>(list: readonly T[], n: number, day: number): T[] {
  if (list.length <= n) return [...list];
  const start = (((day * n) % list.length) + list.length) % list.length;
  return Array.from({ length: n }, (_, i) => list[(start + i) % list.length] as T);
}

/** Days since 1 Jan 1970 (UTC): the rotation key for the daily country searches. */
export const dayNumber = (now: Date = new Date()) => Math.floor(now.getTime() / 86_400_000);

/**
 * The radar's country news searches (owner, 12 Nov 2026: search per country, not per account). One set per country
 * and language: agency words with the drone words (how the press writes it: "politie drone"), the dock words with
 * the drone words, and the dock makers and dock-only aircraft with the agency words. Native words only (principle 7).
 *
 * Owner decision 25 (17 Nov 2026): every agency word and every dock maker / dock-only aircraft is searched. Each day
 * the country-only words and the first three general words, plus rotating words up to 8 agency searches (at least 2),
 * and DJI plus 3 rotating maker words (upkeep refreshes the searches daily), so search and rescue, ambulance, ports
 * and the rest are covered, not only the first six words; "DJI" is in every day's set; the dock-word searches
 * carry the drone words so they are not noise.
 */
export function countryNewsQueries(language: string, country: string | null, override?: WatchInput["keywordOverride"], day: number = dayNumber()): FeedQuery[] {
  const kw = keywordsFor(language, override);
  const c = country ? country.toUpperCase() : null;
  const drone = or(kw.drone.slice(0, 3));
  const agencies = agencyWordsFor(language, c, override);
  const out: FeedQuery[] = [];
  // Country-only words (COUNTRY_AGENCY_WORDS) come first in the list and stay in every day's set.
  // Every day: the country-only words and the first three general words (police, fire …); the rest rotate in.
  const own = new Set(countryOnlyAgencyWords(language, c).map((w) => w.toLowerCase()));
  const general = agencies.filter((w) => !own.has(w.toLowerCase()));
  const pinned = [...agencies.filter((w) => own.has(w.toLowerCase())), ...general.slice(0, 3)];
  const todays = [...pinned, ...rotate(general.slice(3), Math.max(2, 8 - pinned.length), day)];
  for (const agency of todays) out.push({ query: `${quoteIfSpaced(agency)} ${drone}`, language, country: c });
  for (let i = 0; i < Math.min(kw.dock.length, 8); i += 4) out.push({ query: `${or(withPlurals(kw.dock.slice(i, i + 4), language))} ${drone}`, language, country: c });
  const makers = ["DJI", ...rotate([...VENDOR_WORDS.filter((v) => v !== "DJI"), ...DOCK_ONLY_AIRCRAFT], 3, day)];
  out.push({ query: `${or(makers)} ${or(rotate(agencies, 3, day))}`, language, country: c });
  return dedupe(out.filter((q) => q.query.trim().length > 0));
}
