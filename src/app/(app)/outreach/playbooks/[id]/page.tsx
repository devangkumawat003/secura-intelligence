import { Suspense } from "react";
import type { Metadata } from "next";
import { PlaybookEditorPanel } from "@/modules/outreach/server";
import { LoadingNote } from "../../loading-note";

export const metadata: Metadata = { title: "Playbook · Outreach" };
type SP = Promise<Record<string, string | string[] | undefined>>;

async function Body({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: SP }) {
  const [{ id }, sp] = await Promise.all([params, searchParams]);
  const v = Number.parseInt(typeof sp.version === "string" ? sp.version : "", 10);
  return <PlaybookEditorPanel id={id} version={Number.isFinite(v) && v > 0 ? v : null} />;
}

/** V7_Playbook: steps, waits, subject and body with variable chips, attachments, talking points, versions, live preview. */
export default function PlaybookPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: SP }) {
  return (
    <Suspense fallback={<LoadingNote />}>
      <Body params={params} searchParams={searchParams} />
    </Suspense>
  );
}
