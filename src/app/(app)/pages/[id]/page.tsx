import { Suspense } from "react";
import type { Metadata } from "next";
import { SavedPagePanel, SavedPageSkeleton } from "@/modules/evidence/server";
import { SectionErrorBoundary } from "@/shared/ui/section-error";

export const metadata: Metadata = { title: "Saved page" };

export default function SavedPageRoute({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  return (
    <SectionErrorBoundary label="this page">
      <Suspense fallback={<SavedPageSkeleton />}>
        <SavedPagePanel params={params} searchParams={searchParams} />
      </Suspense>
    </SectionErrorBoundary>
  );
}
