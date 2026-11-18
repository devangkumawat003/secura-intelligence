import { Suspense } from "react";
import type { Metadata } from "next";
import { EventsLoading } from "@/modules/events";
import { EditionRecordPanel } from "@/modules/events/server";

export const metadata: Metadata = { title: "Exhibitors" };

export default function EditionExhibitorsPage({ params }: PageProps<"/events/[id]/exhibitors">) {
  return (
    <Suspense fallback={<EventsLoading />}>
      <EditionRecordPanel params={params} tab="exhibitors" />
    </Suspense>
  );
}
