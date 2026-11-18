import { Suspense } from "react";
import type { Metadata } from "next";
import { PlaybooksPanel } from "@/modules/outreach/server";
import { LoadingNote } from "../loading-note";

export const metadata: Metadata = { title: "Playbooks · Outreach" };

export default function PlaybooksPage() {
  return (
    <Suspense fallback={<LoadingNote />}>
      <PlaybooksPanel />
    </Suspense>
  );
}
