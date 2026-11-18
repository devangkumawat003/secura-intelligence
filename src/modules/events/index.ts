// Public, client-safe entry of the events module (vocab, pure helpers, types).
// Server-only queries, actions and panels live in ./server.ts (`@/modules/events/server`).
export * from "./rules/vocab";
export { editionDate, editionTitle, membershipPeriod, placeAndDate } from "./rules/format";
export { wordsAroundName } from "./rules/proof";
export type * from "./server/types";
export { EventsLoading } from "./ui/v7-loading";
