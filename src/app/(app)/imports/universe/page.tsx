import { Suspense } from "react";
import type { Metadata } from "next";
import { ImportsSkeleton, UniverseImportHeader, UniverseImportPanel } from "@/modules/imports/server";
import { SectionErrorBoundary } from "@/shared/ui/section-error";

export const metadata: Metadata = { title: "Import agencies" };

export default function UniverseImportPage() {
  return (
    <>
      <UniverseImportHeader />
      <SectionErrorBoundary label="the imports">
        <Suspense fallback={<ImportsSkeleton />}>
          <UniverseImportPanel />
        </Suspense>
      </SectionErrorBoundary>
    </>
  );
}
