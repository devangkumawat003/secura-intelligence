import s from "./ui.module.css";

/** Standard loading placeholder for a streamed block. */
export function LoadingBlock({ rows = 3 }: { rows?: number }) {
  return (
    <p className={s.loading} aria-busy="true" style={{ minHeight: rows * 22 }}>
      Loading…
    </p>
  );
}
