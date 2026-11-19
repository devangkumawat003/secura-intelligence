import { redirect } from "next/navigation";

/** Pending review moved into the Review queue as the Added automatically tab (S-local-80); old links keep working. */
export default function PendingReviewPage() {
  redirect("/review?tab=auto");
}
