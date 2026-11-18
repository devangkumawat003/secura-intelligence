import { Suspense } from "react";
import type { Metadata } from "next";
import { ReviewQueueView } from "@/modules/todo/server";
import { Small } from "@/shared/kit";
import { SectionErrorBoundary } from "@/shared/ui/section-error";

export const metadata: Metadata = { title: "Review queue" };
type SP = Promise<Record<string, string | string[] | undefined>>;

async function Body({ searchParams }: { searchParams: SP }) {
  return <ReviewQueueView searchParams={await searchParams} />;
}

/** V7 Review queue (V7-7; boards V7_Review, V7_ReviewMatch, V7_ReviewErrors, V7_ReviewCameBack). */
export default function ReviewPage({ searchParams }: { searchParams: SP }) {
  return (
    <SectionErrorBoundary label="the review queue">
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
