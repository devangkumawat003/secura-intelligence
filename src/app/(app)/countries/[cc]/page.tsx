import { Suspense } from "react";
import { MarketsLoading } from "@/modules/markets";
import { CountryPanel } from "@/modules/markets/server";

export const metadata = { title: "Country" };

export default function CountryPage({ params }: PageProps<"/countries/[cc]">) {
  return (
    <Suspense fallback={<MarketsLoading />}>
      <CountryPanel params={params} tab="overview" />
    </Suspense>
  );
}
