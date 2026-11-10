import { Suspense } from "react";
import type { Metadata } from "next";
import { BriefPanel } from "@/modules/briefs/server";
import { LoadingBlock } from "@/shared/ui/loading";
import { SectionErrorBoundary } from "@/shared/ui/section-error";

export const metadata: Metadata = { title: "Champion Brief" };

export default function BriefPage({ params }: PageProps<"/briefs/[id]">) {
  return (
    <SectionErrorBoundary label="this brief">
      <Suspense fallback={<LoadingBlock rows={12} />}>
        <BriefPanel params={params} />
      </Suspense>
    </SectionErrorBoundary>
  );
}
