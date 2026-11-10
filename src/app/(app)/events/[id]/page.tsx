import { Suspense } from "react";
import type { Metadata } from "next";
import { EventPagePanel } from "@/modules/events/server";
import { LoadingBlock } from "@/shared/ui/loading";
import { SectionErrorBoundary } from "@/shared/ui/section-error";

export const metadata: Metadata = { title: "Event" };

export default function EventDetailPage({ params }: PageProps<"/events/[id]">) {
  return (
    <SectionErrorBoundary label="this event">
      <Suspense fallback={<LoadingBlock rows={8} />}>
        <EventPagePanel params={params} />
      </Suspense>
    </SectionErrorBoundary>
  );
}
