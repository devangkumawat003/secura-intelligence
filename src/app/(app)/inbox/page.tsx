import { Suspense } from "react";
import type { Metadata } from "next";
import { InboxPanel } from "@/modules/todo/server";
import { LoadingBlock } from "@/shared/ui/loading";
import { SectionErrorBoundary } from "@/shared/ui/section-error";

export const metadata: Metadata = { title: "Inbox" };

export default function InboxPage({ searchParams }: PageProps<"/inbox">) {
  return (
    <SectionErrorBoundary label="the inbox">
      <Suspense fallback={<LoadingBlock rows={10} />}>
        <InboxPanel searchParams={searchParams} />
      </Suspense>
    </SectionErrorBoundary>
  );
}
