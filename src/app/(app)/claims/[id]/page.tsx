import { Suspense } from "react";
import type { Metadata } from "next";
import { ClaimPagePanel, ClaimPageSkeleton } from "@/modules/claims/server";
import { SectionErrorBoundary } from "@/shared/ui/section-error";

export const metadata: Metadata = { title: "Fact" };

export default function ClaimPage({ params }: { params: Promise<{ id: string }> }) {
  return (
    <SectionErrorBoundary label="this fact">
      <Suspense fallback={<ClaimPageSkeleton />}>
        <ClaimPagePanel params={params} />
      </Suspense>
    </SectionErrorBoundary>
  );
}
