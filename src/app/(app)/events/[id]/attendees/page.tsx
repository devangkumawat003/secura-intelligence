import { Suspense } from "react";
import type { Metadata } from "next";
import { EventsLoading } from "@/modules/events";
import { EditionRecordPanel } from "@/modules/events/server";

export const metadata: Metadata = { title: "Attendees" };

export default function EditionAttendeesPage({ params, searchParams }: PageProps<"/events/[id]/attendees">) {
  return (
    <Suspense fallback={<EventsLoading />}>
      <EditionRecordPanel params={params} tab="attendees" searchParams={searchParams} />
    </Suspense>
  );
}
