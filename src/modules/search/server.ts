// Server-only entry of the search module (owner decision 22, S-local-50): the indexer job and hybrid search.
import "server-only";

export { runSearchIndex, embedPending, pruneStale, loadSearchParams, SEARCH_INDEX_JOB, type IndexOptions, type IndexResult } from "./server/indexer";
export { searchDatabase, getChunk, indexStats, snippetFor, SEARCH_TOO_SLOW, type SearchFilters, type SearchHit, type SearchResult } from "./server/search";
export { embedConfig, embedTexts, EMBED_DIMENSIONS, type EmbedConfig } from "./server/embed";
