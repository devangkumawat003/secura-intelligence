"use client";

import { ConfirmWithReasonModal } from "@/shared/ui/confirm-with-reason-modal";
import { alikePercent } from "@/shared/ui/words";
import type { Candidate } from "../../server/resolve/types";

/**
 * Adding a new record while an existing one looks very alike needs one line
 * saying why it is different (kept in the history).
 */
export function StrongMatchModal({
  isOpen,
  candidate,
  isLoading,
  onConfirm,
  onDismiss,
}: {
  isOpen: boolean;
  /** The look-alike; null when only the server noticed it. */
  candidate: Candidate | null;
  isLoading: boolean;
  onConfirm: (reason: string) => void;
  onDismiss: () => void;
}) {
  return (
    <ConfirmWithReasonModal
      isOpen={isOpen}
      title="Is it really a different one?"
      confirmText="Add as new"
      reasonLabel="Why is it a different one?"
      isLoading={isLoading}
      onDismiss={onDismiss}
      onConfirm={onConfirm}
    >
      {candidate ? (
        <p>
          This looks like <b>{candidate.label}</b>
          {` (${alikePercent(candidate.score)})${candidate.detail ? `, ${candidate.detail}` : ""}. Why is it a different one?`}
        </p>
      ) : (
        <p>We already have one that looks very alike. Why is this a different one?</p>
      )}
    </ConfirmWithReasonModal>
  );
}
