"use client";

import { useEffect, useId, useRef, useState } from "react";
import s from "./kit.module.css";

/** Client leaf behind `HelpTip`: a real button with a small panel (role="tooltip"). Spans only, so it fits in a label or table header. */
export function HelpTipButton({ text }: { text: string }) {
  const [open, setOpen] = useState(false);
  const [hover, setHover] = useState(false);
  const ref = useRef<HTMLSpanElement>(null);
  const id = useId();
  useEffect(() => {
    if (!open) return;
    function onDoc(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", onDoc);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onDoc);
      document.removeEventListener("keydown", onKey);
    };
  }, [open]);
  const shown = open || hover;
  return (
    <span ref={ref} className={s.helpWrap} onMouseEnter={() => setHover(true)} onMouseLeave={() => setHover(false)}>
      <button
        type="button"
        className={s.help}
        aria-label={`Help: ${text}`}
        aria-expanded={open}
        aria-describedby={shown ? id : undefined}
        onClick={(e) => {
          e.preventDefault();
          e.stopPropagation();
          setOpen((v) => !v);
        }}
      >
        <span aria-hidden="true">?</span>
      </button>
      {shown ? (
        <span id={id} role="tooltip" className={s.helpPanel}>
          {text}
        </span>
      ) : null}
    </span>
  );
}
