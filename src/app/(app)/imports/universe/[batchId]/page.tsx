import { Suspense } from "react";
import type { Metadata } from "next";
import { ImportsSkeleton, UniverseBatchPanel } from "@/modules/imports/server";
import { SectionErrorBoundary } from "@/shared/ui/section-error";

export const metadata: Metadata = { title: "Import" };

export default function UniverseBatchPage({
  params,
  searchParams,
}: {
  params: Promise<{ batchId: string }>;
  searchParams: Promise<Record<string, string | string[] | undefined>>;
}) {
  return (
    <SectionErrorBoundary label="this import">
      <Suspense fallback={<ImportsSkeleton />}>
        <UniverseBatchPanel params={params} searchParams={searchParams} />
      </Suspense>
    </SectionErrorBoundary>
  );
}
