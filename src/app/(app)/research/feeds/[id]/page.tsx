import { Suspense } from "react";
import type { Metadata } from "next";
import { FeedPanel } from "@/modules/collectors/server";
import { LoadingBlock } from "@/shared/ui/loading";
import { SectionErrorBoundary } from "@/shared/ui/section-error";

export const metadata: Metadata = { title: "Feed" };

export default function FeedPage({ params }: PageProps<"/research/feeds/[id]">) {
  return (
    <SectionErrorBoundary label="this feed">
      <Suspense fallback={<LoadingBlock rows={10} />}>
        <FeedPanel params={params} />
      </Suspense>
    </SectionErrorBoundary>
  );
}
