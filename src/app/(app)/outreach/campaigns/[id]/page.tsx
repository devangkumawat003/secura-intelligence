import { redirect } from "next/navigation";

/** A campaign opens in the wizard (Finish setup), starting at step 1. */
export default async function CampaignPage({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  redirect(`/outreach/campaigns/new/1?campaign=${encodeURIComponent(id)}`);
}
