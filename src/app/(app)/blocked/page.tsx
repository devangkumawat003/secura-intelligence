import { Suspense } from "react";
import type { Metadata } from "next";
import { BlockedPagePanel, BlockedPageSkeleton } from "@/modules/blocking/server";
import { SectionErrorBoundary } from "@/shared/ui/section-error";

export const metadata: Metadata = { title: "Blocked" };

export default function BlockedRoute({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  return (
    <SectionErrorBoundary label="the Blocked list">
      <Suspense fallback={<BlockedPageSkeleton />}>
        <BlockedPagePanel searchParams={searchParams} />
      </Suspense>
    </SectionErrorBoundary>
  );
}
