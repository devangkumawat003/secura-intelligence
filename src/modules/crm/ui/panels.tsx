import "server-only";
// Server Components: fetch with the queries, hand plain props to the client views.
import { getCrmSyncStatus, getIntroducers, getWaysIn } from "../server/queries";
import { IntroducersView } from "./introducers-view";
import { CrmSyncSettingsView } from "./sync-settings-view";
import { WaysInCard } from "./ways-in-card";

/** Account page › "Ways in". Render inside <Suspense>. */
export async function WaysInPanel({ accountId }: { accountId: string }) {
  return <WaysInCard accountId={accountId} view={await getWaysIn(accountId)} />;
}

/** Person page › "Who can introduce them". Render inside <Suspense>. */
export async function IntroducersPanel({ personId }: { personId: string }) {
  return <IntroducersView paths={await getIntroducers(personId)} />;
}

/** Settings › CRM sync. Render inside <Suspense>. */
export async function CrmSyncSettingsPanel() {
  return <CrmSyncSettingsView statuses={await getCrmSyncStatus()} />;
}
