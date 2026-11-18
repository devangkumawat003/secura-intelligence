import { Suspense } from "react";
import type { Metadata } from "next";
import { KundliDocumentPanel } from "@/modules/accounts/server";
import { SectionErrorBoundary } from "@/shared/ui/section-error";
import { LoadingNote } from "../../loading-note";

export const metadata: Metadata = { title: "Kundli" };

async function Body({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <KundliDocumentPanel accountId={id} />;
}

/** V7 Kundli document view (board V7_KundliView, owner decision 3). */
export default function KundliPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <SectionErrorBoundary label="this Kundli">
      <Suspense fallback={<LoadingNote />}>
        <Body params={params} />
      </Suspense>
    </SectionErrorBoundary>
  );
}
