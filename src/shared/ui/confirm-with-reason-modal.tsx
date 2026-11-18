"use client";

import { useEffect, useId, useRef, useState, type ReactNode } from "react";
import k from "@/shared/kit/kit.module.css";

/**
 * Confirm-with-reason (docs/design.md §4.1): a modal with a required reason.
 * Submit stays disabled until a reason of at least `minLength` characters is
 * given. The caller audits the reason (e.g. create-despite-match, FR-ACCT-9).
 * V7 kit: a native <dialog>, controlled by `isOpen`.
 */
export function ConfirmWithReasonModal({
  isOpen,
  title,
  subtitle,
  children,
  reasonLabel = "Reason",
  reasonHelp,
  confirmText,
  isLoading = false,
  minLength = 5,
  onConfirm,
  onDismiss,
}: {
  isOpen: boolean;
  title: string;
  subtitle?: string;
  children?: ReactNode;
  reasonLabel?: string;
  reasonHelp?: string;
  confirmText: string;
  /** Kept for old callers; V7 buttons have no icons. */
  confirmIcon?: unknown;
  isLoading?: boolean;
  minLength?: number;
  onConfirm: (reason: string) => void;
  onDismiss: () => void;
}) {
  const ref = useRef<HTMLDialogElement>(null);
  const titleId = useId();
  const reasonId = useId();
  const [reason, setReason] = useState("");
  const [touched, setTouched] = useState(false);
  const valid = reason.trim().length >= minLength;
  const close = () => {
    setReason("");
    setTouched(false);
    onDismiss();
  };

  useEffect(() => {
    const d = ref.current;
    if (!d) return;
    if (isOpen && !d.open) d.showModal();
    if (!isOpen && d.open) d.close();
  }, [isOpen]);

  return (
    <dialog
      ref={ref}
      className={k.modal}
      aria-labelledby={titleId}
      onCancel={(e) => {
        e.preventDefault();
        if (!isLoading) close();
      }}
    >
      {isOpen ? (
        <div className={k.modalBody}>
          <div className={k.stack} style={{ gap: 4 }}>
            <h2 className={k.section} id={titleId}>
              {title}
            </h2>
            {subtitle ? <p className={k.muted}>{subtitle}</p> : null}
          </div>
          {children}
          <label className={k.field} htmlFor={reasonId}>
            <span className={k.small}>{reasonLabel} (required)</span>
            <textarea
              id={reasonId}
              className={k.control}
              required
              rows={3}
              maxLength={500}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              onBlur={() => setTouched(true)}
              aria-invalid={touched && !valid}
            />
            {reasonHelp ? <span className={k.small}>{reasonHelp}</span> : null}
            {touched && !valid ? <span className={k.errorText}>{`Give a reason of at least ${minLength} characters.`}</span> : null}
          </label>
          <div className={k.modalFoot}>
            <button type="button" className={k.textBtn} onClick={close} disabled={isLoading}>
              Cancel
            </button>
            <button type="button" className={k.primary} disabled={!valid || isLoading} aria-busy={isLoading} onClick={() => onConfirm(reason.trim())}>
              {isLoading ? "Working…" : confirmText}
            </button>
          </div>
        </div>
      ) : null}
    </dialog>
  );
}
