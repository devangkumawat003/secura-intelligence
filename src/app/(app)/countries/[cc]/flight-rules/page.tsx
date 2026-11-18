import { Suspense } from "react";
import { MarketsLoading } from "@/modules/markets";
import { CountryPanel } from "@/modules/markets/server";

export const metadata = { title: "Flight rules" };

export default function CountryPage({ params }: PageProps<"/countries/[cc]/flight-rules">) {
  return (
    <Suspense fallback={<MarketsLoading />}>
      <CountryPanel params={params} tab="flight" />
    </Suspense>
  );
}
