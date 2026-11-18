import { Suspense } from "react";
import { MarketsMessagingPanel } from "@/modules/markets/server";
import { MarketsLoading } from "@/modules/markets";

export const metadata = { title: "Messaging matrix" };

export default function MessagingPage({ searchParams }: { searchParams: Promise<Record<string, string | string[] | undefined>> }) {
  return (
    <Suspense fallback={<MarketsLoading />}>
      <MarketsMessagingPanel searchParams={searchParams} />
    </Suspense>
  );
}
