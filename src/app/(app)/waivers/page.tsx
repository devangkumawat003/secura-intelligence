import { Suspense } from "react";
import type { Metadata } from "next";
import { WaiversPanel } from "@/modules/waivers/server";
import { LoadingBlock } from "@/shared/ui/loading";
import { PageHeader } from "@/shared/ui/page-header";
import { SectionErrorBoundary } from "@/shared/ui/section-error";
import { WAIVER_WORDS as W } from "@/shared/ui/words";

export const metadata: Metadata = { title: W.title };

export default function WaiversPage({ searchParams }: PageProps<"/waivers">) {
  return (
    <>
      <PageHeader title={W.title} description={W.description} />
      <SectionErrorBoundary label="the waivers">
        <Suspense fallback={<LoadingBlock rows={8} />}>
          <WaiversPanel searchParams={searchParams as Promise<{ filter?: string; page?: string }>} />
        </Suspense>
      </SectionErrorBoundary>
    </>
  );
}
