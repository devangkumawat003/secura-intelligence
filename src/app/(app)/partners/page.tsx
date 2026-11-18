import { Suspense } from "react";
import type { Metadata } from "next";
import { PartnersListPanel } from "@/modules/partners/server";
import { Small } from "@/shared/kit";
import { SectionErrorBoundary } from "@/shared/ui/section-error";

export const metadata: Metadata = { title: "Partners" };
type SP = Promise<Record<string, string | string[] | undefined>>;

async function Body({ searchParams }: { searchParams: SP }) {
  return <PartnersListPanel searchParams={await searchParams} />;
}

/** Partners list (S-local-58): partners from the Secura partners page and the CRM sync. */
export default function PartnersPage({ searchParams }: { searchParams: SP }) {
  return (
    <SectionErrorBoundary label="the partners">
      <Suspense fallback={<div aria-busy="true" style={{ padding: "var(--s5) 0" }}><Small>Loading…</Small></div>}>
        <Body searchParams={searchParams} />
      </Suspense>
    </SectionErrorBoundary>
  );
}
