// Client-safe entry of the search module (owner decision 22, S-local-50): vocab, params and the pure text rules.
export { SEARCH_KINDS, DEFAULT_INDEX_KINDS, toSearchKind, normalizeSearchKinds, anyWordQuery, isTransient, entityPath, searchParamsSchema, parseSearchParams, DEFAULT_SEARCH_PARAMS, isSearchableClaim, isSearchableSuggestion, type SearchKind, type SearchParams } from "./rules/vocab";
export { chunkText, cleanText, accountText, claimText, personText, eventText, tenderText, countryFactText, suggestionText, valueText, type Built } from "./rules/chunk-text";
