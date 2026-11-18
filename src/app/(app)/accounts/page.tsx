import { Suspense } from "react";
import type { Metadata } from "next";
import { AccountsListV7Panel } from "@/modules/accounts/server";
import { SectionErrorBoundary } from "@/shared/ui/section-error";
import { LoadingNote } from "./loading-note";

export const metadata: Metadata = { title: "Accounts" };
type SP = Promise<Record<string, string | string[] | undefined>>;

async function Body({ searchParams }: { searchParams: SP }) {
  return <AccountsListV7Panel searchParams={await searchParams} />;
}

/** V7 Accounts (board V7_Accounts, owner decision 18). */
export default function AccountsPage({ searchParams }: { searchParams: SP }) {
  return (
    <SectionErrorBoundary label="accounts">
      <Suspense fallback={<LoadingNote />}>
        <Body searchParams={searchParams} />
      </Suspense>
    </SectionErrorBoundary>
  );
}
