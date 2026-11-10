import { VENDOR_WORDS, keywordsFor, languageFor, type LanguageKeywords } from "./keywords";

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
  const dock = kw.dock.slice(0, 3);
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
    { query: `${or(kw.drone.slice(0, 2))} ${or(kw.dock.slice(0, 3))} ${or(kw.agency.slice(0, 3))}`, language, country: c },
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
