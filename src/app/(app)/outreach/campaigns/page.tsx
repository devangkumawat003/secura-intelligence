import { Suspense } from "react";
import type { Metadata } from "next";
import { CampaignsPanel } from "@/modules/outreach/server";
import { LoadingNote } from "../loading-note";

export const metadata: Metadata = { title: "Outreach" };
type SP = Promise<Record<string, string | string[] | undefined>>;

async function Body({ searchParams }: { searchParams: SP }) {
  return <CampaignsPanel searchParams={await searchParams} />;
}

export default function CampaignsPage({ searchParams }: { searchParams: SP }) {
  return (
    <Suspense fallback={<LoadingNote />}>
      <Body searchParams={searchParams} />
    </Suspense>
  );
}
