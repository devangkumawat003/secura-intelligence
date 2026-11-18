import { Suspense } from "react";
import type { Metadata } from "next";
import { CampaignWizardPanel } from "@/modules/outreach/server";
import { LoadingNote } from "../../../loading-note";

export const metadata: Metadata = { title: "New campaign" };
type SP = Promise<Record<string, string | string[] | undefined>>;

async function Body({ params, searchParams }: { params: Promise<{ step: string }>; searchParams: SP }) {
  const [{ step }, sp] = await Promise.all([params, searchParams]);
  return <CampaignWizardPanel step={Number(step)} searchParams={sp} />;
}

/** V7_CampaignStep1, V7_CampaignNew (step 2), V7_CampaignStep3, V7_CampaignStep4. */
export default function CampaignStepPage({ params, searchParams }: { params: Promise<{ step: string }>; searchParams: SP }) {
  return (
    <Suspense fallback={<LoadingNote />}>
      <Body params={params} searchParams={searchParams} />
    </Suspense>
  );
}
