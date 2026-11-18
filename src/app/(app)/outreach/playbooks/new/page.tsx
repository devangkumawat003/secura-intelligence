import { Suspense } from "react";
import type { Metadata } from "next";
import { PlaybookEditorPanel } from "@/modules/outreach/server";
import { LoadingNote } from "../../loading-note";

export const metadata: Metadata = { title: "New playbook · Outreach" };

export default function NewPlaybookPage() {
  return (
    <Suspense fallback={<LoadingNote />}>
      <PlaybookEditorPanel id={null} version={null} />
    </Suspense>
  );
}
