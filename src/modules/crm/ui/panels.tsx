import "server-only";
// Server Components: fetch with the queries, hand plain props to the client views.
import { getCrmSyncStatus } from "../server/queries";
import { CrmSyncSettingsView } from "./sync-settings-view";

/** Settings › CRM sync. Render inside <Suspense>. */
export async function CrmSyncSettingsPanel() {
  return <CrmSyncSettingsView statuses={await getCrmSyncStatus()} />;
}
