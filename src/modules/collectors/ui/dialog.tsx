"use client";

import { useEffect, useId, useRef, type ReactNode } from "react";
import { kitStyles as k } from "@/shared/kit";

/**
 * A controlled native <dialog> on the V7 kit (open while mounted). Used where
 * a modal is opened by state rather than by its own trigger button.
 */
export function Dialog({ title, subtitle, onClose, children, footer }: { title: string; subtitle?: string; onClose: () => void; children: ReactNode; footer?: ReactNode }) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  useEffect(() => {
    const d = ref.current;
    if (d && !d.open) d.showModal();
    return () => d?.close();
  }, []);
  return (
    <dialog
      ref={ref}
      className={k.modal}
      aria-labelledby={titleId}
      onCancel={(e) => {
        e.preventDefault();
        onClose();
      }}
    >
      <div className={k.modalBody}>
        <div className={k.stack} style={{ gap: 4 }}>
          <h2 className={k.section} id={titleId}>
            {title}
          </h2>
          {subtitle ? <p className={k.muted}>{subtitle}</p> : null}
        </div>
        {children}
        {footer ? <div className={k.modalFoot}>{footer}</div> : null}
      </div>
    </dialog>
  );
}
