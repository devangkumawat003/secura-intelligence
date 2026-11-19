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
