// Public, client-safe entry of the events module (vocab, pure helpers, types).
// Server-only queries, actions and panels live in ./server.ts (`@/modules/events/server`).
export * from "./rules/vocab";
export { editionDate, editionTitle, membershipPeriod, placeAndDate } from "./rules/format";
export { wordsAroundName } from "./rules/proof";
export { checkFigure, numbersIn, FIGURE_METRICS, FIGURE_BOUNDS, FIGURE_BASES, FIGURE_UNITS, type FigureMetric, type FigureBound, type FigureBasis } from "./rules/figures";
export { checkDetail, datesIn, siteOf, DETAIL_FIELDS, type DetailField, type DetailCheck } from "./rules/details";
export type * from "./server/types";
export { EventsLoading } from "./ui/v7-loading";
