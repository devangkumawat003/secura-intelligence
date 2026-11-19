import { Suspense } from "react";
import type { Metadata } from "next";
import { EventsLoading } from "@/modules/events";
import { EditionRecordPanel } from "@/modules/events/server";

export const metadata: Metadata = { title: "Event" };

/** Edition record › Overview. An old /events/<series id> link redirects to the series record. */
export default function EditionPage({ params, searchParams }: PageProps<"/events/[id]">) {
  return (
    <Suspense fallback={<EventsLoading />}>
      <EditionRecordPanel params={params} searchParams={searchParams} tab="overview" />
    </Suspense>
  );
}
