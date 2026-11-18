import type { ReactNode } from "react";
import s from "./ui.module.css";
import k from "@/shared/kit/kit.module.css";

/**
 * One key figure on a record masthead (docs/design.md §6.2): small label, the
 * value, an optional hint. V7 kit: plain text, no tile.
 */
export function KeyFigure({ label, value, hint }: { label: string; value: ReactNode; hint?: string }) {
  return (
    <div className={s.keyFigure}>
      <span className={k.small}>{label}</span>
      {typeof value === "string" || typeof value === "number" ? (
        <span className={s.keyFigureValue}>{String(value)}</span>
      ) : (
        <div>{value}</div>
      )}
      {hint ? <span className={k.small}>{hint}</span> : null}
    </div>
  );
}

/** A wrapping row of key figures. */
export function KeyFigures({ children }: { children: ReactNode }) {
  return <div className={s.figures}>{children}</div>;
}
