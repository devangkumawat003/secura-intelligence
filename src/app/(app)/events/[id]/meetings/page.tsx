import { Suspense } from "react";
import type { Metadata } from "next";
import { EventsLoading } from "@/modules/events";
import { EditionRecordPanel } from "@/modules/events/server";

export const metadata: Metadata = { title: "Meetings" };

export default function EditionMeetingsPage({ params }: PageProps<"/events/[id]/meetings">) {
  return (
    <Suspense fallback={<EventsLoading />}>
      <EditionRecordPanel params={params} tab="meetings" />
    </Suspense>
  );
}
