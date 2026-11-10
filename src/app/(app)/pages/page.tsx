import { Suspense } from "react";
import type { Metadata } from "next";
import { SavedPagesHeader, SavedPagesPanel, SavedPagesSkeleton } from "@/modules/evidence/server";
import { SectionErrorBoundary } from "@/shared/ui/section-error";

export const metadata: Metadata = { title: "Saved pages" };

export default function SavedPagesRoute({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  return (
    <>
      <SavedPagesHeader />
      <SectionErrorBoundary label="saved pages">
        <Suspense fallback={<SavedPagesSkeleton />}>
          <SavedPagesPanel searchParams={searchParams} />
        </Suspense>
      </SectionErrorBoundary>
    </>
  );
}
