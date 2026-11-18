// Client-safe entry of the checks module (S-local-65): the catalog, hit shape and pure rules.
export {
  DATA_CHECKS,
  DATA_CHECK_KEYS,
  DATA_CHECK_NODES,
  SQL_CHECK_KEYS,
  HIT_KINDS,
  MAX_SAMPLE,
  DEFAULT_DATA_CHECK_PARAMS,
  isDataCheckKey,
  parseSample,
  hitHref,
  takeSample,
  parseDataCheckParams,
  dataCheckHitSchema,
  type DataCheckKey,
  type DataCheckNode,
  type DataCheckHit,
  type DataCheckParams,
  type HitKind,
} from "./rules/catalog";
export { dockFactsWithoutDockWord, dockFactsWithUnknownMaker, factsProvenOnlyByFutureWords, overdueWatches, DOCK_MAKERS, type FactRow, type WatchRow } from "./rules/ts-checks";
export { TEST_DATA_MARKERS } from "./rules/test-data";
