import { Suspense } from "react";
import type { Metadata } from "next";
import { BidsPanel } from "@/modules/bids/server";
import { TendersPanel, TendersTabsBar } from "@/modules/tenders/server";
import { LoadingBlock } from "@/shared/ui/loading";
import { PageHeader } from "@/shared/ui/page-header";
import { SectionErrorBoundary } from "@/shared/ui/section-error";
import { TENDER_WORDS } from "@/shared/ui/words";

export const metadata: Metadata = { title: TENDER_WORDS.title };

async function Body({ searchParams }: { searchParams: PageProps<"/tenders">["searchParams"] }) {
  const sp = await searchParams;
  const bids = sp.tab === "bids";
  return (
    <>
      <TendersTabsBar current={bids ? "bids" : "notices"} />
      <SectionErrorBoundary label={bids ? "the bids" : "the tenders"}>
        <Suspense fallback={<LoadingBlock rows={8} />}>{bids ? <BidsPanel /> : <TendersPanel searchParams={sp} />}</Suspense>
      </SectionErrorBoundary>
    </>
  );
}

export default function TendersPage({ searchParams }: PageProps<"/tenders">) {
  return (
    <>
      <PageHeader
        title={TENDER_WORDS.title}
        description={TENDER_WORDS.description}
      />
      <Suspense fallback={<LoadingBlock rows={8} />}>
        <Body searchParams={searchParams} />
      </Suspense>
    </>
  );
}
