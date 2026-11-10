// Client-safe entry of the imports module (owner decision 10, FR-SRC-8):
// the CSV reader, the universe row rules and the screen words.
export { parseCsv, type CsvParseResult, type CsvRecord } from "./rules/csv";
export {
  UNIVERSE_COLUMNS,
  UNIVERSE_MAX_BYTES,
  UNIVERSE_MAX_ROWS,
  UNIVERSE_REQUIRED_COLUMNS,
  checkUniverseFile,
  checkUniverseRow,
  duplicateKey,
  normaliseAgencyType,
  normaliseDomain,
  normaliseHeader,
  type CheckedRow,
  type UniverseColumn,
  type UniverseFileResult,
  type UniverseRow,
} from "./rules/universe-row";
export {
  IMPORT_PAGE_SIZE,
  PREVIEW_FILTERS,
  PREVIEW_STATES,
  ROW_DECISIONS,
  matchWords,
  summaryWords,
  type PreviewFilter,
  type PreviewState,
  type RowDecision,
} from "./rules/vocab";
export type * from "./server/types";
