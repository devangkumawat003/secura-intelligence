import { Suspense } from "react";
import type { Metadata } from "next";
import { AccountsListPanel, AccountsListSkeleton } from "@/modules/accounts/server";

export const metadata: Metadata = { title: "Accounts" };

export default function AccountsPage({ searchParams }: PageProps<"/accounts">) {
  return (
    <Suspense fallback={<AccountsListSkeleton />}>
      <AccountsListPanel searchParams={searchParams} />
    </Suspense>
  );
}
