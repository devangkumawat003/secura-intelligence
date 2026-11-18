// Server-only public entry of the recommendations module (owner decision 14).
import "server-only";

export { getAccountTimeline, getPriorityAccounts, getStaleRecords, signalLine, type PriorityAccountRow, type PriorityAccountsView, type SignalLine, type StaleRecordRow } from "./server/queries";
export { PriorityAccountsSection, StaleRecordsSection } from "./ui/panels";
// V7-3 Signals (S-local-35, rule 9.15) and the nightly detect_changes job.
export { getPrioritySignals, getSignal, getSignalsByWeek, getSignalsPage, listAccountChanges, signalsCsv, type AccountChangeRow, type SignalDetail, type SignalFilters, type SignalListItem, type SignalsPage } from "./server/signals";
export { runDetectChangesJob, DETECT_CHANGES_JOB, type DetectChangesResult } from "./server/detect-changes";
export { SignalsView, signalFilters as signalFiltersFrom } from "./ui/signals-view";
