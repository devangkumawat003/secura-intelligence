import { Suspense } from "react";
import type { Metadata } from "next";
import { AccountPagePanel, AccountPageSkeleton } from "@/modules/accounts/server";
import { SectionErrorBoundary } from "@/shared/ui/section-error";

export const metadata: Metadata = { title: "Account" };

export default function AccountPage({ params }: PageProps<"/accounts/[id]">) {
  return (
    <SectionErrorBoundary label="this account">
      <Suspense fallback={<AccountPageSkeleton />}>
        <AccountPagePanel params={params} />
      </Suspense>
    </SectionErrorBoundary>
  );
}
