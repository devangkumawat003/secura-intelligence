// Server-only public entry of the recommendations module (owner decision 14).
import "server-only";

export { getAccountTimeline, getPriorityAccounts, getStaleRecords, signalLine, type PriorityAccountRow, type PriorityAccountsView, type SignalLine, type StaleRecordRow } from "./server/queries";
export { AccountSignalsPanel, PriorityAccountsSection, StaleRecordsSection } from "./ui/panels";
