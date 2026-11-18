import { Small } from "@/shared/kit";

/** Suspense fallback for Markets and country pages (kit, no Blade). */
export function MarketsLoading() {
  return (
    <p aria-busy="true" style={{ margin: 0 }}>
      <Small>Loading…</Small>
    </p>
  );
}
