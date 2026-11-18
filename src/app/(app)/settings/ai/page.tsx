import { Suspense } from "react";
import type { Metadata } from "next";
import { SettingsAiView } from "@/modules/admin/server";
import { Small } from "@/shared/kit";
import { SectionErrorBoundary } from "@/shared/ui/section-error";

export const metadata: Metadata = { title: "AI agent · Settings" };
type SP = Promise<Record<string, string | string[] | undefined>>;

async function Body({ searchParams }: { searchParams: SP }) {
  await searchParams;
  return <SettingsAiView />;
}

/** V7-7 Settings › AI agent (board V7_Settings). */
export default function Page({ searchParams }: { searchParams: SP }) {
  return (
    <SectionErrorBoundary label="AI agent">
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
