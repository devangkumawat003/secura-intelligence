import { Suspense } from "react";
import { MarketsLoading } from "@/modules/markets";
import { CountryPanel } from "@/modules/markets/server";

export const metadata = { title: "Procurement rules" };

export default function CountryPage({ params }: PageProps<"/countries/[cc]/procurement">) {
  return (
    <Suspense fallback={<MarketsLoading />}>
      <CountryPanel params={params} tab="procurement" />
    </Suspense>
  );
}
