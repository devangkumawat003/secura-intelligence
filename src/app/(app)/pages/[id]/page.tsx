import { Suspense } from "react";
import type { Metadata } from "next";
import { PageFindingsPanel } from "@/modules/accounts/server";
import { SavedPagePanel, SavedPageSkeleton } from "@/modules/evidence/server";
import { LoadingBlock } from "@/shared/ui/loading";
import { SectionErrorBoundary } from "@/shared/ui/section-error";

export const metadata: Metadata = { title: "Saved page" };

export default function SavedPageRoute({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  return (
    <SectionErrorBoundary label="this page">
      <Suspense fallback={<SavedPageSkeleton />}>
        <SavedPagePanel
          params={params}
          searchParams={searchParams}
          top={
            <SectionErrorBoundary label="the AI suggestions of this page">
              <Suspense fallback={<LoadingBlock rows={4} />}>
                <PageFindingsPanel params={params} />
              </Suspense>
            </SectionErrorBoundary>
          }
        />
      </Suspense>
    </SectionErrorBoundary>
  );
}
