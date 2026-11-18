import { Suspense } from "react";
import type { Metadata } from "next";
import { AccountRecordPanel } from "@/modules/accounts/server";
import { SectionErrorBoundary } from "@/shared/ui/section-error";
import { LoadingNote } from "../../loading-note";

export const metadata: Metadata = { title: "Account" };
type SP = Promise<Record<string, string | string[] | undefined>>;

async function Body({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: SP }) {
  const { id } = await params;
  return <AccountRecordPanel accountId={id} tab="procurement" searchParams={await searchParams} />;
}

/** V7 Account record, procurement tab (board V7_AccProcurement, owner decision 18). */
export default function AccountProcurementPage({ params, searchParams }: { params: Promise<{ id: string }>; searchParams: SP }) {
  return (
    <SectionErrorBoundary label="this account">
      <Suspense fallback={<LoadingNote />}>
        <Body params={params} searchParams={searchParams} />
      </Suspense>
    </SectionErrorBoundary>
  );
}
