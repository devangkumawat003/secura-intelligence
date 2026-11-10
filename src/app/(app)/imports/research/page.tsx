import type { Metadata } from "next";
import { ResearchFormatCard, ResearchImportHeader, ResearchUploadCard } from "@/modules/imports/server";
import { SectionErrorBoundary } from "@/shared/ui/section-error";

export const metadata: Metadata = { title: "Import research" };

export default function ResearchImportPage() {
  return (
    <>
      <ResearchImportHeader />
      <SectionErrorBoundary label="the research import">
        <ResearchUploadCard />
        <div style={{ height: 24 }} />
        <ResearchFormatCard />
      </SectionErrorBoundary>
    </>
  );
}
