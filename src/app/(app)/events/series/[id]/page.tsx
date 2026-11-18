import { Suspense } from "react";
import type { Metadata } from "next";
import { EventsLoading } from "@/modules/events";
import { SeriesRecordPanel } from "@/modules/events/server";

export const metadata: Metadata = { title: "Event series" };

export default function SeriesPage({ params }: PageProps<"/events/series/[id]">) {
  return (
    <Suspense fallback={<EventsLoading />}>
      <SeriesRecordPanel params={params} />
    </Suspense>
  );
}
