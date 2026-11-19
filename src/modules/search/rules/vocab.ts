import { z } from "zod";

/** What the search index holds (S-local-50, `search_chunk.entity_kind`). Must match the DB CHECK list exactly. */
export const SEARCH_KINDS = ["page", "claim", "account", "person", "event", "tender", "country_fact", "kundli", "suggestion"] as const;
export type SearchKind = (typeof SEARCH_KINDS)[number];

/**
 * What an index run covers when no kinds are named: the app's own data, not saved pages (owner, 18 Nov 2026).
 * Pages were 75,172 of the index's chunks and 84% of the database (1.4 of 1.7 GB); the Researcher reaches page
 * content through the facts and quotes taken from them and opens a saved page directly (`read_saved`). Pages are
 * indexed only when asked for by name: `npm run index -- --kind page`. Chunks already stored stay searchable.
 */
export const DEFAULT_INDEX_KINDS: readonly SearchKind[] = SEARCH_KINDS.filter((k) => k !== "page");

/**
 * The words a model or a person naturally uses for each kind (19 Nov 2026: the Researcher sent "person" fine but other
 * turns send "contact", "people", "fact", "pages"…). Keys are lower-case, spaces and dashes as underscores.
 */
const KIND_SYNONYMS: Readonly<Record<string, SearchKind>> = {
  page: "page", pages: "page", saved_page: "page", saved_pages: "page", article: "page", articles: "page", source: "page", sources: "page", source_item: "page", document: "page", documents: "page", news: "page",
  claim: "claim", claims: "claim", fact: "claim", facts: "claim", evidence: "claim", proof: "claim",
  account: "account", accounts: "account", agency: "account", agencies: "account", organisation: "account", organization: "account", organisations: "account", organizations: "account", org: "account",
  person: "person", persons: "person", people: "person", contact: "person", contacts: "person", champion: "person", champions: "person", employee: "person", staff: "person",
  event: "event", events: "event", conference: "event", conferences: "event", edition: "event", event_edition: "event",
  tender: "tender", tenders: "tender", waiver: "tender", waivers: "tender", notice: "tender", notices: "tender", register_record: "tender", procurement: "tender",
  country_fact: "country_fact", country_facts: "country_fact", country: "country_fact", countries: "country_fact", market: "country_fact", markets: "country_fact", rule: "country_fact", rules: "country_fact",
  kundli: "kundli", kundlis: "kundli", dossier: "kundli",
  suggestion: "suggestion", suggestions: "suggestion", ai_suggestion: "suggestion", ai_suggestions: "suggestion", proposal: "suggestion", proposals: "suggestion", research_answer: "suggestion",
};

/** One kind word → the index's kind, or null when it means nothing we index. Pure. */
export function toSearchKind(word: string): SearchKind | null {
  const key = word.trim().toLowerCase().replace(/[\s-]+/g, "_");
  return KIND_SYNONYMS[key] ?? null;
}

/**
 * The kinds filter as sent (any words) → the index's kinds, de-duplicated, plus the words that mean nothing we index.
 * Unknown words are dropped, never an error: a search with fewer filters is better than a failed turn. When every word
 * is unknown, `kinds` is empty and the search covers every kind. Pure.
 */
export function normalizeSearchKinds(words: readonly string[] | null | undefined): { kinds: SearchKind[]; dropped: string[] } {
  const kinds: SearchKind[] = [];
  const dropped: string[] = [];
  for (const w of words ?? []) {
    const k = toSearchKind(w);
    if (k === null) dropped.push(w);
    else if (!kinds.includes(k)) kinds.push(k);
  }
  return { kinds, dropped };
}

/**
 * The keyword search needs every word on one chunk (`websearch_to_tsquery`: words are joined with AND), so a long
 * question ("Gdańsk straż pożarna grupa dronowa dowódca kierownik") often matches nothing. This is the fallback query
 * with any of the words (websearch `or`), de-duplicated, operators and one-letter words removed; null when fewer than
 * two words are left (the first search already was the any-word search). Pure.
 */
export function anyWordQuery(query: string): string | null {
  const words: string[] = [];
  for (const raw of query.toLowerCase().split(/[^\p{L}\p{N}]+/u)) {
    if (raw.length < 2 || raw === "or" || words.includes(raw)) continue;
    words.push(raw);
  }
  return words.length >= 2 ? words.join(" or ") : null;
}

/** The screen that shows each kind (Researcher answers link every entity). */
export function entityPath(kind: SearchKind, id: string, accountId: string | null = null): string {
  switch (kind) {
    case "page":
      return `/pages/${id}`;
    case "claim":
      return `/claims/${id}`;
    case "account":
      return `/accounts/${id}`;
    case "person":
      return `/people/${id}`;
    case "event":
      return `/events/${id}`;
    case "tender":
      return `/tenders?record=${id}`;
    case "country_fact":
      return accountId ? `/accounts/${accountId}` : "/markets";
    case "kundli":
    case "suggestion":
      return accountId ? `/accounts/${accountId}` : "/review";
  }
}

/** Search parameters (`rule_version 'search'`); defaults are Supabase's hybrid-search defaults. Pure. */
export const searchParamsSchema = z.object({
  rrfK: z.number().int().min(1).default(50),
  fullTextWeight: z.number().min(0).default(1),
  semanticWeight: z.number().min(0).default(1),
  k: z.number().int().min(1).max(50).default(10),
  /** Most keyword matches `search_chunks` ranks (S-local-98c; ranking reads each chunk's tsvector from disk). */
  rankPool: z.number().int().min(100).max(10000).default(2000),
  embedModel: z.string().min(1).default("bge-m3"),
  dimensions: z.number().int().min(1).default(1024),
  chunkChars: z.number().int().min(400).max(20000).default(3200),
  overlapChars: z.number().int().min(0).max(4000).default(400),
});
export type SearchParams = z.infer<typeof searchParamsSchema>;
export const DEFAULT_SEARCH_PARAMS: SearchParams = searchParamsSchema.parse({});

export function parseSearchParams(raw: unknown): SearchParams {
  const r = searchParamsSchema.safeParse(raw ?? {});
  return r.success ? r.data : DEFAULT_SEARCH_PARAMS;
}

/**
 * Indexer errors worth waiting out (then resuming from the cursor): the network, a gateway or statement timeout, an
 * overloaded database, Cloudflare's 520–524 in front of Supabase (13 Nov 2026: "521: Web server is down").
 */
export function isTransient(message: string): boolean {
  return /fetch failed|timeout|timed out|ECONNRESET|ETIMEDOUT|ENOTFOUND|socket hang up|\b50[234]\b|\b52[0-4]\b|web server is down|too many connections|canceling statement/i.test(message);
}

/**
 * Which rows stay in the index (remediation plan Phase 7, 19 Nov 2026). A claim's status is only `new`, `reviewed`
 * or `archived` (CHECK since P3.4): a merged fact, a fact an Undo removed (S-local-51) and a fact a clean-up set aside
 * are all `archived`, so `archived` leaves the index. (Before: the drop test looked for "rejected", "retracted" and
 * "merged", statuses claims never take, so 73 archived facts stayed searchable.) A suggestion is indexed only while it
 * waits for review (`proposed`): accepted or edited ones became facts, rejected and undone ones are gone.
 */
export const isSearchableClaim = (status: string | null | undefined): boolean => status !== "archived";
export const isSearchableSuggestion = (status: string | null | undefined): boolean => status === "proposed";
