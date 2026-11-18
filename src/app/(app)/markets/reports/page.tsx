import { Suspense } from "react";
import { MarketsReportsPanel } from "@/modules/markets/server";
import { MarketsLoading } from "@/modules/markets";

export const metadata = { title: "Reports" };

export default function MarketReportsPage() {
  return (
    <Suspense fallback={<MarketsLoading />}>
      <MarketsReportsPanel />
    </Suspense>
  );
}
