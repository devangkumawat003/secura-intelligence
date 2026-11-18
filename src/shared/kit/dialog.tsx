"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";
import s from "./kit.module.css";

/**
 * A native <dialog> whose open state the caller owns (V7-11a, for legacy
 * screens that open a modal from state rather than from a trigger button).
 * Esc calls `onDismiss`; nothing renders inside while closed.
 */
export function ControlledModal({
  isOpen,
  onDismiss,
  title,
  description,
  children,
  footer,
  wide,
}: {
  isOpen: boolean;
  onDismiss: () => void;
  title: string;
  description?: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
  /** 720px instead of 560px. */
  wide?: boolean;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (isOpen && !d.open) d.showModal();
    if (!isOpen && d.open) d.close();
  }, [isOpen]);
  return (
    <dialog
      ref={ref}
      className={s.modal}
      style={wide ? { width: "min(720px, calc(100vw - 32px))" } : undefined}
      aria-labelledby={titleId}
      onCancel={(e) => {
        e.preventDefault();
        onDismiss();
      }}
    >
      {isOpen ? (
        <div className={s.modalBody}>
          <div className={s.stack} style={{ gap: 4 }}>
            <h2 className={s.section} id={titleId}>
              {title}
            </h2>
            {description ? <p className={s.muted}>{description}</p> : null}
          </div>
          {children}
          {footer ? <div className={s.modalFoot}>{footer}</div> : null}
        </div>
      ) : null}
    </dialog>
  );
}
