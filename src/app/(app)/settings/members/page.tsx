import { Suspense } from "react";
import type { Metadata } from "next";
import { SettingsMembersView } from "@/modules/admin/server";
import { Small } from "@/shared/kit";
import { SectionErrorBoundary } from "@/shared/ui/section-error";

export const metadata: Metadata = { title: "Members · Settings" };
type SP = Promise<Record<string, string | string[] | undefined>>;

async function Body({ searchParams }: { searchParams: SP }) {
  await searchParams;
  return <SettingsMembersView />;
}

/** V7-7 Settings › Members (board V7_SetMembers). */
export default function Page({ searchParams }: { searchParams: SP }) {
  return (
    <SectionErrorBoundary label="Members">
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
