import { Suspense } from "react";
import type { Metadata } from "next";
import { SourcesSettingsView } from "@/modules/collectors/server";
import { Small } from "@/shared/kit";
import { SectionErrorBoundary } from "@/shared/ui/section-error";

export const metadata: Metadata = { title: "Research sources · Settings" };
type SP = Promise<Record<string, string | string[] | undefined>>;

async function Body({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  return <SourcesSettingsView searchParams={sp} />;
}

/** V7-7 Settings › Research sources (board V7_SetSources). */
export default function Page({ searchParams }: { searchParams: SP }) {
  return (
    <SectionErrorBoundary label="Research sources">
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
