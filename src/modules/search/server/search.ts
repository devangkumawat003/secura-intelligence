import "server-only";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { Database } from "@/shared/db/types";
import { entityPath, type SearchKind } from "../rules/vocab";
import { embedConfig, embedTexts, toVector } from "./embed";
import { loadSearchParams } from "./indexer";

type Db = SupabaseClient<Database>;

export type SearchFilters = { country?: string | null; accountId?: string | null; kinds?: SearchKind[]; statuses?: string[] };
export type SearchHit = {
  kind: SearchKind;
  id: string;
  chunk: number;
  title: string | null;
  snippet: string;
  path: string;
  accountId: string | null;
  country: string | null;
  status: string | null;
  publishedOn: string | null;
  sourceItemId: string | null;
  score: number;
};
export type SearchResult = { hits: SearchHit[]; mode: "hybrid" | "full_text"; note: string | null };

/** Words around the first query word found, else the start; at most `max` characters. Pure. */
export function snippetFor(text: string, query: string, max = 600): string {
  const t = text.replace(/\s+/g, " ").trim();
  if (t.length <= max) return t;
  const words = query.toLowerCase().split(/\W+/u).filter((w) => w.length >= 4);
  const lower = t.toLowerCase();
  const at = words.map((w) => lower.indexOf(w)).filter((i) => i >= 0).sort((a, b) => a - b)[0] ?? 0;
  const start = Math.max(0, at - Math.floor(max / 3));
  return `${start > 0 ? "…" : ""}${t.slice(start, start + max).trim()}${start + max < t.length ? "…" : ""}`;
}

/**
 * Hybrid search over the index as the caller (RLS applies): the query is embedded locally and fused with full-text
 * matches (`search_chunks`). If the embedder is down, full-text alone answers and the result says so.
 */
export async function searchDatabase(db: Db, query: string, filters: SearchFilters = {}, k?: number): Promise<SearchResult> {
  const params = await loadSearchParams(db);
  const embed = embedConfig();
  let vector: string | null = null;
  let note: string | null = null;
  if (embed) {
    try {
      const [v] = await embedTexts(embed, [query]);
      vector = v ? toVector(v) : null;
    } catch (err) {
      note = `Meaning search is unavailable (${err instanceof Error ? err.message : String(err)}); keyword matches only.`;
    }
  } else note = "No embedder is set; keyword matches only.";
  const { data, error } = await db.rpc("search_chunks", {
    p_query: query,
    p_embedding: vector ?? undefined,
    p_filters: {
      ...(filters.country ? { country: filters.country.toUpperCase() } : {}),
      ...(filters.accountId ? { account_id: filters.accountId } : {}),
      ...(filters.kinds?.length ? { kinds: filters.kinds } : {}),
      ...(filters.statuses?.length ? { statuses: filters.statuses } : {}),
    },
    p_k: k ?? params.k,
    p_full_text_weight: params.fullTextWeight,
    p_semantic_weight: params.semanticWeight,
    p_rrf_k: params.rrfK,
  });
  if (error) throw new Error(`Search failed: ${error.message}`);
  const hits = (data ?? []).map((r) => ({
    kind: r.entity_kind as SearchKind,
    id: r.entity_id,
    chunk: r.chunk_no,
    title: r.title,
    snippet: snippetFor(r.text, query),
    path: entityPath(r.entity_kind as SearchKind, r.entity_id, r.account_id),
    accountId: r.account_id,
    country: r.country,
    status: r.status,
    publishedOn: r.published_on,
    sourceItemId: r.source_item_id,
    score: Math.round(r.score * 10_000) / 10_000,
  }));
  return { hits, mode: vector ? "hybrid" : "full_text", note };
}

/** One chunk's full text (the agent reads more of a hit). */
export async function getChunk(db: Db, kind: SearchKind, id: string, chunk = 0): Promise<{ title: string | null; text: string; chunks: number } | null> {
  const [{ data }, { count }] = await Promise.all([
    db.from("search_chunk").select("title, text").eq("entity_kind", kind).eq("entity_id", id).eq("chunk_no", chunk).maybeSingle(),
    db.from("search_chunk").select("id", { count: "exact", head: true }).eq("entity_kind", kind).eq("entity_id", id),
  ]);
  return data ? { title: data.title, text: data.text, chunks: count ?? 1 } : null;
}

/** Index size per kind, for Settings and the run log. */
export async function indexStats(db: Db): Promise<{ kind: string; chunks: number; unembedded: number }[]> {
  const kinds = ["page", "claim", "account", "person", "event", "tender", "country_fact", "kundli", "suggestion"] as const;
  return Promise.all(
    kinds.map(async (kind) => {
      const [all, missing] = await Promise.all([
        db.from("search_chunk").select("id", { count: "exact", head: true }).eq("entity_kind", kind),
        db.from("search_chunk").select("id", { count: "exact", head: true }).eq("entity_kind", kind).is("embedding", null),
      ]);
      return { kind, chunks: all.count ?? 0, unembedded: missing.count ?? 0 };
    }),
  );
}
