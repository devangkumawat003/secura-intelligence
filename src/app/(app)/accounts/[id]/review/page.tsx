import { Suspense } from "react";
import type { Metadata } from "next";
import { AgencyReviewPanel, AgencyReviewSkeleton } from "@/modules/accounts/server";
import { SectionErrorBoundary } from "@/shared/ui/section-error";

export const metadata: Metadata = { title: "Review agency" };

export default function AgencyReviewPage({ params }: PageProps<"/accounts/[id]/review">) {
  return (
    <SectionErrorBoundary label="this agency's answers">
      <Suspense fallback={<AgencyReviewSkeleton />}>
        <AgencyReviewPanel params={params} />
      </Suspense>
    </SectionErrorBoundary>
  );
}
