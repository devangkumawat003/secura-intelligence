import { Suspense } from "react";
import type { Metadata } from "next";
import { SignalsView } from "@/modules/recommendations/server";
import { Small } from "@/shared/kit";
import { SectionErrorBoundary } from "@/shared/ui/section-error";

export const metadata: Metadata = { title: "Signals" };
type SP = Promise<Record<string, string | string[] | undefined>>;

async function Body({ searchParams }: { searchParams: SP }) {
  return <SignalsView searchParams={await searchParams} />;
}

/** V7 Signals (rule 9.15, S-local-35, boards V7_Signals and V7_SignalsTender). */
export default function SignalsPage({ searchParams }: { searchParams: SP }) {
  return (
    <SectionErrorBoundary label="signals">
      <Suspense
        fallback={
          <div aria-busy="true" style={{ padding: "var(--s5) 0" }}>
            <Small>Loading…</Small>
          </div>
        }
      >
        <Body searchParams={searchParams} />
      </Suspense>
    </SectionErrorBoundary>
  );
}
