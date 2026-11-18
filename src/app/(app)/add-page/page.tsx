import { Suspense } from "react";
import type { Metadata } from "next";
import { getCurrentAppUser } from "@/modules/admin/server";
import { AddPageKit } from "@/modules/evidence/server";
import { Small } from "@/shared/kit";
import { SectionErrorBoundary } from "@/shared/ui/section-error";

export const metadata: Metadata = { title: "Add page" };

async function Body() {
  const me = await getCurrentAppUser();
  return <AddPageKit signedBy={me.user?.display_name ?? me.user?.email ?? "you"} />;
}

/** V7 Add page (V7-7, board V7_AddPage): web address, pasted text, file or team note. */
export default function AddPagePage() {
  return (
    <SectionErrorBoundary label="the add page form">
      <Suspense
        fallback={
          <div aria-busy="true" style={{ padding: "var(--s5) 0" }}>
            <Small>Loading…</Small>
          </div>
        }
      >
        <Body />
      </Suspense>
    </SectionErrorBoundary>
  );
}
