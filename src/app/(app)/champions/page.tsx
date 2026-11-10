import { Suspense } from "react";
import type { Metadata } from "next";
import { ChampionsListPanel, ChampionsListSkeleton } from "@/modules/champions/server";
import { SectionErrorBoundary } from "@/shared/ui/section-error";

export const metadata: Metadata = { title: "Champions" };

export default function ChampionsPage({ searchParams }: PageProps<"/champions">) {
  return (
    <SectionErrorBoundary label="champion records">
      <Suspense fallback={<ChampionsListSkeleton />}>
        <ChampionsListPanel searchParams={searchParams} />
      </Suspense>
    </SectionErrorBoundary>
  );
}
