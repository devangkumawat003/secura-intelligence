import "server-only";
import { SectionCard } from "@/shared/ui/section-card";
import { PRIORITY_WORDS as W } from "@/shared/ui/words";
import { getPriorityAccounts, getStaleRecords } from "../server/queries";
import { PriorityAccountsList, StaleRecordsList } from "./priority-view";

/** Inbox › Priority accounts. Render inside <Suspense>. */
export async function PriorityAccountsSection() {
  const view = await getPriorityAccounts(25);
  return (
    <SectionCard title={W.title} about={W.about}>
      <PriorityAccountsList view={view} />
    </SectionCard>
  );
}

/** Inbox › Stale records. Render inside <Suspense>. */
export async function StaleRecordsSection() {
  const { rows, total } = await getStaleRecords(15);
  return (
    <SectionCard title={`${W.staleTitle} · ${total}`} about={W.staleAbout}>
      <StaleRecordsList rows={rows} total={total} />
    </SectionCard>
  );
}
