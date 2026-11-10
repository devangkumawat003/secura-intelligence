import { Suspense } from "react";
import type { Metadata } from "next";
import { ReportsPanel } from "@/modules/reports/server";
import { LoadingBlock } from "@/shared/ui/loading";
import { PageHeader } from "@/shared/ui/page-header";
import { SectionErrorBoundary } from "@/shared/ui/section-error";
import { REPORT_WORDS as W } from "@/shared/ui/words";

export const metadata: Metadata = { title: W.title };

export default function ReportsPage({ searchParams }: PageProps<"/reports">) {
  return (
    <>
      <PageHeader title={W.title} description={W.description} />
      <SectionErrorBoundary label="the reports">
        <Suspense fallback={<LoadingBlock rows={8} />}>
          <ReportsPanel searchParams={searchParams as Promise<{ tab?: string }>} />
        </Suspense>
      </SectionErrorBoundary>
    </>
  );
}
