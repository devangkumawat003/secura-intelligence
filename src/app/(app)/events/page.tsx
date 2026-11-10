import { Suspense } from "react";
import type { Metadata } from "next";
import { EventsPanel } from "@/modules/events/server";
import { LoadingBlock } from "@/shared/ui/loading";
import { PageHeader } from "@/shared/ui/page-header";
import { SectionErrorBoundary } from "@/shared/ui/section-error";
import { EVENT_WORDS as W } from "@/shared/ui/words";

export const metadata: Metadata = { title: W.title };

export default function EventsPage({ searchParams }: PageProps<"/events">) {
  return (
    <>
      <PageHeader title={W.title} description={W.description} />
      <SectionErrorBoundary label="the events">
        <Suspense fallback={<LoadingBlock rows={8} />}>
          <EventsPanel searchParams={searchParams as Promise<{ tab?: string }>} />
        </Suspense>
      </SectionErrorBoundary>
    </>
  );
}
