import { Suspense } from "react";
import type { Metadata } from "next";
import { AddSourceView } from "@/modules/collectors/server";
import { Small } from "@/shared/kit";
import { SectionErrorBoundary } from "@/shared/ui/section-error";

export const metadata: Metadata = { title: "Add source · Settings" };
type SP = Promise<Record<string, string | string[] | undefined>>;

async function Body({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  return <AddSourceView searchParams={sp} />;
}

/** V7-7 Settings › Add source (board V7_SetAddSource). */
export default function Page({ searchParams }: { searchParams: SP }) {
  return (
    <SectionErrorBoundary label="Add source">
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
