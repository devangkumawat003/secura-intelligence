import { Suspense } from "react";
import type { Metadata } from "next";
import { LeadsPanel } from "@/modules/leads/server";
import { LoadingBlock } from "@/shared/ui/loading";
import { SectionErrorBoundary } from "@/shared/ui/section-error";

export const metadata: Metadata = { title: "Leads" };

export default function LeadsPage() {
  return (
    <SectionErrorBoundary label="the leads">
      <Suspense fallback={<LoadingBlock rows={8} />}>
        <LeadsPanel />
      </Suspense>
    </SectionErrorBoundary>
  );
}
