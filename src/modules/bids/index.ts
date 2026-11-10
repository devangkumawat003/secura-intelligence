// Public entry of the bids module (P9c, S-local-21): client-safe rules and the
// Server Actions (a "use server" file is safe to import from client code).
// Server reads and panels live in `@/modules/bids/server`.
export * from "./rules/stage";
export { bidStats, type BidStatInput, type BidStatsResult } from "./rules/stats";
export { BID_DOC_MAX_BYTES, BID_DOC_TYPES, detectBidDoc, type BidDocExt } from "./rules/doc-type";
export { advanceBidAction, bidDocumentLinkAction, createBidAction, listBidDocumentsAction, saveBidDetailsAction, uploadBidDocumentAction } from "./server/actions";
export type * from "./server/types";
