import "server-only";
import type { ReactNode } from "react";
import { DockAtAccountCell, getDockSummaries } from "@/modules/accounts/server";
import { getWaiversPage } from "../server/queries";
import { WaiversView } from "./waivers-view";

/** `/waivers` (P9d). Render inside <Suspense>. Decision 30: the Dock column is rendered here (server) per account. */
export async function WaiversPanel({ searchParams }: { searchParams: Promise<{ filter?: string | string[]; page?: string | string[] }> }) {
  const sp = await searchParams;
  const one = (v: string | string[] | undefined) => (Array.isArray(v) ? v[0] : v);
  const page = await getWaiversPage({ filter: one(sp.filter), page: one(sp.page) });
  const ids = [...new Set(page.rows.map((r) => r.accountId).filter((id): id is string => Boolean(id)))];
  const docks = await getDockSummaries(ids);
  const dockCells: Record<string, ReactNode> = Object.fromEntries(ids.map((id) => [id, <DockAtAccountCell key={id} dock={docks.get(id)} />]));
  return <WaiversView page={page} dockCells={dockCells} />;
}
