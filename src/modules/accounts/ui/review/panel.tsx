// Server Component: loads the agency review and hands plain props to the client screen.
import { notFound, redirect } from "next/navigation";
import { getAgencyReview } from "../../server/review";
import { AgencyReviewScreen } from "./review-view";

/** `/accounts/[id]/review`. Render inside <Suspense>. */
export async function AgencyReviewPanel({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const lookup = await getAgencyReview(id);
  if (lookup.status === "not_found") notFound();
  if (lookup.status === "merged") redirect(`/accounts/${lookup.winnerId}/review`);
  return <AgencyReviewScreen review={lookup.review} />;
}
