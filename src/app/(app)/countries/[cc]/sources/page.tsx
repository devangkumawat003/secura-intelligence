import { Suspense } from "react";
import { MarketsLoading } from "@/modules/markets";
import { CountryPanel } from "@/modules/markets/server";

export const metadata = { title: "Sources" };

export default function CountryPage({ params, searchParams }: PageProps<"/countries/[cc]/sources">) {
  return (
    <Suspense fallback={<MarketsLoading />}>
      <CountryPanel params={params} tab="sources" searchParams={searchParams} />
    </Suspense>
  );
}
