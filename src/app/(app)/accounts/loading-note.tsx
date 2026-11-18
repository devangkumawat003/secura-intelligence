import { Small } from "@/shared/kit";

/** Fallback while an Accounts panel loads. */
export function LoadingNote() {
  return (
    <div aria-busy="true" style={{ padding: "var(--s5) 0" }}>
      <Small>Loading…</Small>
    </div>
  );
}
