import { redirect } from "next/navigation";

/** Old address: Rank lists moved to /settings/rank-lists. */
export default function OldLaddersPage() {
  redirect("/settings/rank-lists");
}
