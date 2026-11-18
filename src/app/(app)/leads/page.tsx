import { Suspense } from "react";
import type { Metadata } from "next";
import { LeadsV7Panel } from "@/modules/leads/server";
import { Small } from "@/shared/kit";
import { SectionErrorBoundary } from "@/shared/ui/section-error";

export const metadata: Metadata = { title: "Leads" };
type SP = Promise<Record<string, string | string[] | undefined>>;

async function Body({ searchParams }: { searchParams: SP }) {
  return <LeadsV7Panel searchParams={await searchParams} />;
}

/** V7 Leads: list and board (`?view=board`), rule 9.12, S-local-34 (boards V7_Leads, V7_LeadsBoard). */
export default function LeadsPage({ searchParams }: { searchParams: SP }) {
  return (
    <SectionErrorBoundary label="the leads">
      <Suspense fallback={<div aria-busy="true" style={{ padding: "var(--s5) 0" }}><Small>Loading…</Small></div>}>
        <Body searchParams={searchParams} />
      </Suspense>
    </SectionErrorBoundary>
  );
}
