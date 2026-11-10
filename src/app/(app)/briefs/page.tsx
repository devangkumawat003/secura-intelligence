import { Suspense } from "react";
import type { Metadata } from "next";
import { BriefsListPanel } from "@/modules/briefs/server";
import { LoadingBlock } from "@/shared/ui/loading";
import { SectionErrorBoundary } from "@/shared/ui/section-error";

export const metadata: Metadata = { title: "Briefs" };

export default function BriefsPage({ searchParams }: PageProps<"/briefs">) {
  return (
    <SectionErrorBoundary label="the briefs">
      <Suspense fallback={<LoadingBlock rows={6} />}>
        <BriefsListPanel searchParams={searchParams} />
      </Suspense>
    </SectionErrorBoundary>
  );
}
