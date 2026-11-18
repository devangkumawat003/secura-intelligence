import { Small } from "@/shared/kit";

/** Static shell for the account review screen while it streams in (V7 kit). */
export function AgencyReviewSkeleton() {
  return (
    <div aria-busy="true" style={{ padding: "var(--s5) 0" }}>
      <Small>Loading…</Small>
    </div>
  );
}
