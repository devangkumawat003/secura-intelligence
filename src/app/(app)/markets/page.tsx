import { Suspense } from "react";
import { MarketsCountriesPanel } from "@/modules/markets/server";
import { MarketsLoading } from "@/modules/markets";

export const metadata = { title: "Markets" };

export default function MarketsPage({ searchParams }: PageProps<"/markets">) {
  return (
    <Suspense fallback={<MarketsLoading />}>
      <MarketsCountriesPanel searchParams={searchParams} />
    </Suspense>
  );
}
