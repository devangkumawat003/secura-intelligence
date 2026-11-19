// Server-only public entry of the crm module (queries, actions, panels, the sync).
// Client code must import `@/modules/crm` instead.
import "server-only";

export { getCrmSyncStatus, getIntroducers, getWaysIn, hiddenCrmSystems, listHiddenCrmAccountIds } from "./server/queries";
export {
  applyWarmPathAction,
  confirmCrmLinkAction,
  dismissWarmPathAction,
  recheckWarmPathsAction,
  rejectCrmLinkAction,
  setCrmPolicyAction,
  setCrmSyncSwitchAction,
  setReferenceOkAction,
  syncNowAction,
} from "./server/actions";
export { runAllCrmSyncs, runCrmSync, type CrmSyncCounts, type CrmSyncResult } from "./server/sync";
export { CRM_CALLS_JOB, runCrmRecordsSync, type CrmRecordsCounts, type CrmRecordsResult } from "./server/crm-records";
export { computeAllWarmPaths, loadWarmPathRule, refreshAllWarmPaths, type RefreshWarmPathsResult } from "./server/warm-paths";
export { argusSource, fixtureSource, type CrmSource } from "./server/argus-client";
export { flytforceSource } from "./server/flytforce-client";
export { crmSystemConfig, isCrmSystem, listCrmSystems, type CrmSyncMode, type CrmSystemConfig } from "./server/systems";
export { McpClient, withRetry } from "./server/mcp-client";
export { CrmSyncSettingsPanel } from "./ui/panels";
