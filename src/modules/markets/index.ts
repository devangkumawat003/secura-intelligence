// Public, client-safe entry of the markets module (V7-5, S-local-31/32/40):
// pure rules and vocabularies. Server reads and panels: `@/modules/markets/server`.
export * from "./rules/country-priority";
export * from "./rules/vocab";
export { findQuoteOnPage, quotedWords, numberAnchors, nameAnchors, type FoundQuote, type QuoteChecker } from "./rules/quote-find";
export { segmentOfAgencyType, fitFromViewFilters, suggestMessagingPlaybook, type MessagingSuggestion, type PlaybookFit, type SuggestCell, type SuggestPlaybook } from "./rules/messaging-suggest";
export { MarketsLoading } from "./ui/loading";
