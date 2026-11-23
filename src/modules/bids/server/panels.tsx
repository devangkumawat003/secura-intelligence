import "server-only";
import type { ReactNode } from "react";
import { DockAtAccountCell, getDockSummaries } from "@/modules/accounts/server";
import { AccountBidsCard, BidsView } from "../ui/bids-view";
import { getBidBoard } from "./queries";

/** `/tenders?tab=bids`. Render inside <Suspense>. Decision 30: the buyer account's Dock cell is rendered here (server). */
export async function BidsPanel() {
  const board = await getBidBoard();
  const ids = [...new Set(board.bids.map((b) => b.accountId).filter((id): id is string => Boolean(id)))];
  const docks = await getDockSummaries(ids);
  const dockCells: Record<string, ReactNode> = Object.fromEntries(ids.map((id) => [id, <DockAtAccountCell key={id} dock={docks.get(id)} />]));
  return <BidsView board={board} dockCells={dockCells} />;
}

/** Account page › Bids (nothing when the account has none). Render inside <Suspense>. */
export async function AccountBidsPanel({ accountId }: { accountId: string }) {
  return <AccountBidsCard board={await getBidBoard({ accountId })} />;
}
