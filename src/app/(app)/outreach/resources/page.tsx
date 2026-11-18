import { Suspense } from "react";
import type { Metadata } from "next";
import { ResourcesPanel } from "@/modules/outreach/server";
import { LoadingNote } from "../loading-note";

export const metadata: Metadata = { title: "Resources · Outreach" };

export default function ResourcesPage() {
  return (
    <Suspense fallback={<LoadingNote />}>
      <ResourcesPanel />
    </Suspense>
  );
}
