import { Suspense } from "react";
import { ResearcherPagePanel } from "@/modules/researcher/server";
import { LoadingBlock } from "@/shared/ui/loading";
import { SectionErrorBoundary } from "@/shared/ui/section-error";

export const metadata = { title: "Researcher" };

export default function ResearcherPage({ searchParams }: PageProps<"/researcher">) {
  return (
    <SectionErrorBoundary label="the Researcher">
      <Suspense fallback={<LoadingBlock rows={8} />}>
        <ResearcherPagePanel searchParams={searchParams} />
      </Suspense>
    </SectionErrorBoundary>
  );
}
