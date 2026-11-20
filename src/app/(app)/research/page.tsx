import { Suspense } from "react";
import type { Metadata } from "next";
import { ResearchPanel } from "@/modules/collectors/server";
import { LoadingBlock } from "@/shared/ui/loading";
import { SectionErrorBoundary } from "@/shared/ui/section-error";

export const metadata: Metadata = { title: "Research" };
// A discovery run started from Ask continues after the response (`after()`); give it room.
// 1800 s is the most Vercel Pro allows (hosted web app, 20 Nov 2026); runs that need longer go on the Mac.
export const maxDuration = 1800;

export default function ResearchPage({ searchParams }: PageProps<"/research">) {
  return (
    <SectionErrorBoundary label="research">
      <Suspense fallback={<LoadingBlock rows={10} />}>
        <ResearchPanel searchParams={searchParams} />
      </Suspense>
    </SectionErrorBoundary>
  );
}
