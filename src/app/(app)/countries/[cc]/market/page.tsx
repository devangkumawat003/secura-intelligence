import { Suspense } from "react";
import { MarketsLoading } from "@/modules/markets";
import { CountryPanel } from "@/modules/markets/server";

export const metadata = { title: "Market" };

export default function CountryPage({ params }: PageProps<"/countries/[cc]/market">) {
  return (
    <Suspense fallback={<MarketsLoading />}>
      <CountryPanel params={params} tab="market" />
    </Suspense>
  );
}
