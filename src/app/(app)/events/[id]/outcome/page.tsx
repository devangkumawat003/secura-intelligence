import { Suspense } from "react";
import type { Metadata } from "next";
import { EventsLoading } from "@/modules/events";
import { EditionRecordPanel } from "@/modules/events/server";

export const metadata: Metadata = { title: "Outcome" };

export default function EditionOutcomePage({ params }: PageProps<"/events/[id]/outcome">) {
  return (
    <Suspense fallback={<EventsLoading />}>
      <EditionRecordPanel params={params} tab="outcome" />
    </Suspense>
  );
}
