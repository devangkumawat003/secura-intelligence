import { Suspense } from "react";
import type { Metadata } from "next";
import { PersonPagePanel, PersonPageSkeleton } from "@/modules/people/server";
import { SectionErrorBoundary } from "@/shared/ui/section-error";

export const metadata: Metadata = { title: "Person" };

export default function PersonPage({ params }: PageProps<"/people/[id]">) {
  return (
    <SectionErrorBoundary label="this person">
      <Suspense fallback={<PersonPageSkeleton />}>
        <PersonPagePanel params={params} />
      </Suspense>
    </SectionErrorBoundary>
  );
}
