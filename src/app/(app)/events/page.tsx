import { Suspense } from "react";
import type { Metadata } from "next";
import { EventsLoading } from "@/modules/events";
import { EventsPanel } from "@/modules/events/server";

export const metadata: Metadata = { title: "Events" };

export default function EventsPage({ searchParams }: PageProps<"/events">) {
  return (
    <Suspense fallback={<EventsLoading />}>
      <EventsPanel searchParams={searchParams} />
    </Suspense>
  );
}
