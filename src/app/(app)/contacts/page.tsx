import { Suspense } from "react";
import type { Metadata } from "next";
import { ContactsListPanel } from "@/modules/champions/server";
import { SectionErrorBoundary } from "@/shared/ui/section-error";
import { LoadingNote } from "./loading-note";

export const metadata: Metadata = { title: "Contacts" };
type SP = Promise<Record<string, string | string[] | undefined>>;

async function Body({ searchParams }: { searchParams: SP }) {
  return <ContactsListPanel searchParams={await searchParams} />;
}

/** V7 Contacts (rule 9.6, S-local-33, board V7_Contacts). */
export default function ContactsPage({ searchParams }: { searchParams: SP }) {
  return (
    <SectionErrorBoundary label="contacts">
      <Suspense fallback={<LoadingNote />}>
        <Body searchParams={searchParams} />
      </Suspense>
    </SectionErrorBoundary>
  );
}
