import { Suspense } from "react";
import type { Metadata } from "next";
import { ContactRecordPanel } from "@/modules/champions/server";
import { SectionErrorBoundary } from "@/shared/ui/section-error";
import { LoadingNote } from "../../loading-note";

export const metadata: Metadata = { title: "Contact" };

async function Body({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  return <ContactRecordPanel personId={id} tab="activity" />;
}

/** V7 Contact record, activity tab (rule 9.6, S-local-33). */
export default function ContactActivityPage({ params }: PageProps<"/contacts/[id]/activity">) {
  return (
    <SectionErrorBoundary label="this contact">
      <Suspense fallback={<LoadingNote />}>
        <Body params={params} />
      </Suspense>
    </SectionErrorBoundary>
  );
}
