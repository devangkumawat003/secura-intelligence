import "server-only";
import { AccountBidsCard, BidsView } from "../ui/bids-view";
import { getBidBoard } from "./queries";

/** `/tenders?tab=bids`. Render inside <Suspense>. */
export async function BidsPanel() {
  return <BidsView board={await getBidBoard()} />;
}

/** Account page › Bids (nothing when the account has none). Render inside <Suspense>. */
export async function AccountBidsPanel({ accountId }: { accountId: string }) {
  return <AccountBidsCard board={await getBidBoard({ accountId })} />;
}
