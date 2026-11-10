import "server-only";
import { requireUser } from "@/shared/auth/session";
import { AccountLeadCard, LeadsView } from "../ui/leads-view";
import { getAccountLead, getLeadsPage } from "./queries";

/** `/leads`. Render inside <Suspense>. */
export async function LeadsPanel() {
  const page = await getLeadsPage();
  return <LeadsView leads={page.leads} candidates={page.candidates} almost={page.almost} canQualify={page.canQualify} />;
}

/** Account page › Lead. Render inside <Suspense>. */
export async function AccountLeadPanel({ accountId }: { accountId: string }) {
  const [user, { lead, standing }] = await Promise.all([requireUser(), getAccountLead(accountId)]);
  return <AccountLeadCard lead={lead} standing={standing} canQualify={user.tokenRole !== null} />;
}
