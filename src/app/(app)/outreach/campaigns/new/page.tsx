import { redirect } from "next/navigation";

type SP = Promise<Record<string, string | string[] | undefined>>;

/** /outreach/campaigns/new → step 1 (keeps ?account= from "Add to outreach"). */
export default async function NewCampaignPage({ searchParams }: { searchParams: SP }) {
  const sp = await searchParams;
  const qs = new URLSearchParams(Object.entries(sp).flatMap(([k, v]) => (typeof v === "string" ? [[k, v]] : []))).toString();
  redirect(`/outreach/campaigns/new/1${qs ? `?${qs}` : ""}`);
}
