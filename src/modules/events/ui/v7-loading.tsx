import { Small } from "@/shared/kit";

/** Suspense fallback for the V7 Events pages (kit, no Blade). */
export function EventsLoading() {
  return (
    <p aria-busy="true" style={{ margin: 0 }}>
      <Small>Loading…</Small>
    </p>
  );
}
