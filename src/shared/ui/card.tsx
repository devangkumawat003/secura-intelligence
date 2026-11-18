import type { ReactNode } from "react";
import s from "./ui.module.css";

/**
 * A box for something the user acts on as a unit (a To do card, a form
 * block). V7 rule: sections are separated by space, not boxes; use this only
 * for actionable cards. Server-friendly.
 */
export function Card({ children, label, id }: { children: ReactNode; label?: string; id?: string }) {
  return (
    <div className={s.card} aria-label={label} role={label ? "group" : undefined} id={id}>
      {children}
    </div>
  );
}
