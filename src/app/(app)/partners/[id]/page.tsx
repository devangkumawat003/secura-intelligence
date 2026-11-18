import { Suspense } from "react";
import type { Metadata } from "next";
import { PartnerRecordPanel } from "@/modules/partners/server";
import { Small } from "@/shared/kit";
import { SectionErrorBoundary } from "@/shared/ui/section-error";

export const metadata: Metadata = { title: "Partner" };

/** Partner record (S-local-58): the events the partner attends, its people there and our accounts at each edition. */
export default function PartnerPage({ params }: PageProps<"/partners/[id]">) {
  return (
    <SectionErrorBoundary label="this partner">
      <Suspense fallback={<div aria-busy="true" style={{ padding: "var(--s5) 0" }}><Small>Loading…</Small></div>}>
        <PartnerRecordPanel params={params} />
      </Suspense>
    </SectionErrorBoundary>
  );
}
