import "server-only";
import { getCurrentAppUser } from "@/modules/admin/server";
import { AGENCY_TYPE_LABELS } from "@/modules/accounts";
import { LaddersView } from "../../ui/ladders/ladders-view";
import { listLadders } from "./queries";

/** Settings › Rank lists: every ladder by country, with the editor. Render inside <Suspense>. */
export async function LaddersPanel() {
  const [ladders, { user }] = await Promise.all([listLadders(), getCurrentAppUser()]);
  const canApprove = user?.active === true && (user.role === "approver" || user.role === "admin");
  const agencyTypes = Object.entries(AGENCY_TYPE_LABELS).map(([value, label]) => ({ value, label }));
  return <LaddersView ladders={ladders} canApprove={canApprove} agencyTypes={agencyTypes} />;
}
