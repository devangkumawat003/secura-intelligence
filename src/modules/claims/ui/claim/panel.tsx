// Server Component: fetch the claim page, hand plain props to the client view.
import { notFound } from "next/navigation";
import { getClaimPage } from "../../server/read/claim-page";
import { ClaimView } from "./claim-view";

/** `/claims/[id]`. Render inside <Suspense>. */
export async function ClaimPagePanel({ params }: { params: Promise<{ id: string }> }) {
  const { id } = await params;
  const result = await getClaimPage(id);
  if (result.status === "not_found") notFound();
  return <ClaimView claim={result.claim} team={result.team} viewer={result.viewer} />;
}
