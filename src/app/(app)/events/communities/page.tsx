import { Suspense } from "react";
import type { Metadata } from "next";
import { EventsLoading } from "@/modules/events";
import { CommunitiesPanel } from "@/modules/events/server";

export const metadata: Metadata = { title: "Communities" };

/** Legacy communities list (not on the V7 boards), kept reachable from Settings › Other pages. */
export default function CommunitiesPage() {
  return (
    <Suspense fallback={<EventsLoading />}>
      <CommunitiesPanel />
    </Suspense>
  );
}
