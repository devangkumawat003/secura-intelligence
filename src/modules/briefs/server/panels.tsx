import "server-only";
import { notFound } from "next/navigation";
import { z } from "zod";
import { AccountBriefCard, BriefEditorView, BriefsListView } from "../ui/briefs-view";
import { getAccountBrief, getBrief, listBriefs } from "./queries";

type SearchParams = Promise<Record<string, string | string[] | undefined>>;

/** `/briefs`. Render inside <Suspense>. */
export async function BriefsListPanel({ searchParams }: { searchParams: SearchParams }) {
  const sp = await searchParams;
  const create = z.uuid().safeParse(Array.isArray(sp.create) ? sp.create[0] : sp.create);
  const rows = await listBriefs();
  const existing = create.success ? rows.find((r) => r.leadId === create.data && r.status !== "archived") : null;
  return <BriefsListView rows={rows} createForLead={create.success && !existing ? create.data : null} />;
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
