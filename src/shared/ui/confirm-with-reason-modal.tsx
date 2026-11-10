"use client";

import { useState, type ReactNode } from "react";
import { Box, Button, Modal, ModalBody, ModalFooter, ModalHeader, TextArea, type IconComponent } from "@razorpay/blade/components";

/**
 * Confirm-with-reason (docs/design.md §4.1): a modal with a required reason.
 * Submit stays disabled until a reason of at least `minLength` characters is
 * given. The caller audits the reason (e.g. create-despite-match, FR-ACCT-9).
 */
export function ConfirmWithReasonModal({
  isOpen,
  title,
  subtitle,
  children,
  reasonLabel = "Reason",
  reasonHelp,
  confirmText,
  confirmIcon,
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
  /** The confirm button's icon, from ACTION_ICONS (docs/design.md › "Icons"). */
  confirmIcon?: IconComponent;
  isLoading?: boolean;
  minLength?: number;
  onConfirm: (reason: string) => void;
  onDismiss: () => void;
}) {
  const [reason, setReason] = useState("");
  const [touched, setTouched] = useState(false);
  const valid = reason.trim().length >= minLength;
  const close = () => {
    setReason("");
    setTouched(false);
    onDismiss();
  };

  return (
    <Modal isOpen={isOpen} onDismiss={close} size="small" accessibilityLabel={title}>
      <ModalHeader title={title} subtitle={subtitle} />
      <ModalBody>
        <Box display="flex" flexDirection="column" gap="spacing.4">
          {children}
          <TextArea
            label={reasonLabel}
            necessityIndicator="required"
            isRequired
            value={reason}
            onChange={({ value }) => setReason(value ?? "")}
            onBlur={() => setTouched(true)}
            helpText={reasonHelp}
            validationState={touched && !valid ? "error" : "none"}
            errorText={`Give a reason of at least ${minLength} characters.`}
            numberOfLines={3}
            maxCharacters={500}
          />
        </Box>
      </ModalBody>
      <ModalFooter>
        <Box display="flex" justifyContent="flex-end" gap="spacing.3">
          <Button variant="tertiary" onClick={close} isDisabled={isLoading}>
            Cancel
          </Button>
          <Button
            variant="primary"
            icon={confirmIcon}
            isDisabled={!valid}
            isLoading={isLoading}
            onClick={() => onConfirm(reason.trim())}
          >
            {confirmText}
          </Button>
        </Box>
      </ModalFooter>
    </Modal>
  );
}
