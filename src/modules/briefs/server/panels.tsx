import "server-only";
import { notFound } from "next/navigation";
import type { ReactNode } from "react";
import { z } from "zod";
import { DockAtAccountCell, getDockSummaries } from "@/modules/accounts/server";
import { AccountBriefCard, BriefEditorView, BriefsListView } from "../ui/briefs-view";
import { getAccountBrief, getBrief, listBriefs } from "./queries";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

/** `/briefs`. Render inside <Suspense>. */
export async function BriefsListPanel({ searchParams }: { searchParams: SearchParams }) {
  const sp = await searchParams;
  const create = z.uuid().safeParse(Array.isArray(sp.create) ? sp.create[0] : sp.create);
  const rows = await listBriefs();
  const existing = create.success ? rows.find((r) => r.leadId === create.data && r.status !== "archived") : null;
  // Decision 30: the account's Dock cell, rendered here (server) and handed to the client list.
  const ids = [...new Set(rows.map((r) => r.accountId))];
  const docks = await getDockSummaries(ids);
  const dockCells: Record<string, ReactNode> = Object.fromEntries(ids.map((id) => [id, <DockAtAccountCell key={id} dock={docks.get(id)} />]));
  return <BriefsListView rows={rows} createForLead={create.success && !existing ? create.data : null} dockCells={dockCells} />;
}

/** `/briefs/[id]`. Render inside <Suspense>. */
export async function BriefPanel({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const b = await getBrief(id);
  if (!b) notFound();
  return <BriefEditorView b={b} />;
}

/** Account page › Account Brief. Render inside <Suspense>. */
export async function AccountBriefPanel({ accountId }: { accountId: string }) {
  return <AccountBriefCard brief={await getAccountBrief(accountId)} />;
}
