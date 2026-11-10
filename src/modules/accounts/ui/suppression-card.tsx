"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  ActionList,
  ActionListItem,
  Alert,
  Badge,
  Box,
  Button,
  Dropdown,
  DropdownOverlay,
  Modal,
  ModalBody,
  ModalFooter,
  ModalHeader,
  SelectInput,
  Text,
  TextInput,
} from "@razorpay/blade/components";
import { ACTION_ICONS } from "@/shared/ui/action-icons";
import { ConfirmWithReasonModal } from "@/shared/ui/confirm-with-reason-modal";
import { SUPPRESSION_WORDS } from "@/shared/ui/words";
import { SUPPRESSION_REASONS, type SuppressionReason } from "../rules/suppression";
import { addSuppressionAction, endSuppressionAction, type SuppressionActionResult } from "../server/suppression";

export type SuppressionRowView = {
  id: string;
  email: string | null;
  reason: SuppressionReason;
  source: string | null;
  verifiedOn: string | null;
  expiresOn: string | null;
  active: boolean;
  addedOn: string;
};

function AddModal({ accountId, onClose }: { accountId: string; onClose: () => void }) {
  const [isPending, start] = useTransition();
  const [message, setMessage] = useState<SuppressionActionResult | null>(null);
  const [reason, setReason] = useState<SuppressionReason>("do_not_contact");
  const [email, setEmail] = useState("");
  const [source, setSource] = useState("");
  const [verifiedAt, setVerifiedAt] = useState("");
  const [note, setNote] = useState("");
  const router = useRouter();
  const needsSource = reason === "customer" || reason === "open_deal" || reason === "other_crm";
  return (
    <Modal isOpen onDismiss={onClose} size="small" accessibilityLabel="Never email">
      <ModalHeader title="Never email" subtitle="A suppressed agency is never a lead and gets no Ready brief." />
      <ModalBody>
        <Box display="flex" flexDirection="column" gap="spacing.4">
          <Dropdown selectionType="single">
            <SelectInput label="Reason" value={reason} onChange={({ values }) => setReason((values[0] as SuppressionReason) ?? "do_not_contact")} />
            <DropdownOverlay>
              <ActionList>
                {SUPPRESSION_REASONS.map((r) => (
                  <ActionListItem key={r} title={SUPPRESSION_WORDS[r]} value={r} />
                ))}
              </ActionList>
            </DropdownOverlay>
          </Dropdown>
          <TextInput label="Email (leave empty for the whole agency)" value={email} onChange={({ value }) => setEmail(value ?? "")} />
          {needsSource && (
            <>
              <TextInput label="Source (who told you)" value={source} onChange={({ value }) => setSource(value ?? "")} maxCharacters={200} necessityIndicator="required" />
              <TextInput label="Verified on (YYYY-MM-DD)" value={verifiedAt} onChange={({ value }) => setVerifiedAt(value ?? "")} placeholder="2026-10-31" necessityIndicator="required" helpText="Expires after 90 days so it is re-checked." />
            </>
          )}
          <TextInput label="Note (optional)" value={note} onChange={({ value }) => setNote(value ?? "")} maxCharacters={500} />
          {message && <Alert color={message.ok ? "positive" : "negative"} emphasis="subtle" isFullWidth isDismissible={false} description={message.message} />}
        </Box>
      </ModalBody>
      <ModalFooter>
        <Box display="flex" justifyContent="flex-end" gap="spacing.3">
          <Button variant="tertiary" onClick={onClose} isDisabled={isPending}>
            Cancel
          </Button>
          <Button
            variant="primary"
            icon={ACTION_ICONS.add}
            isLoading={isPending}
            onClick={() =>
              start(async () => {
                const r = await addSuppressionAction({ accountId, email: email || null, reason, source, verifiedAt: verifiedAt || null, note });
                setMessage(r);
                if (r.ok) {
                  router.refresh();
                  onClose();
                }
              })
            }
          >
            Add
          </Button>
        </Box>
      </ModalFooter>
    </Modal>
  );
}

export function SuppressionCard({ accountId, rows }: { accountId: string; rows: SuppressionRowView[] }) {
  const [adding, setAdding] = useState(false);
  const [ending, setEnding] = useState<string | null>(null);
  const [isPending, start] = useTransition();
  const [message, setMessage] = useState<SuppressionActionResult | null>(null);
  const router = useRouter();
  const active = rows.filter((r) => r.active);
  return (
    <Box display="flex" flexDirection="column" gap="spacing.3">
      {active.length === 0 ? (
        <Text size="small" color="surface.text.gray.muted">
          Nothing stops us from approaching this agency.
        </Text>
      ) : (
        active.map((r) => (
          <Box key={r.id} display="flex" alignItems="center" gap="spacing.3" flexWrap="wrap">
            <Badge size="small" color="negative">
              {SUPPRESSION_WORDS[r.reason]}
            </Badge>
            <Text size="small">{r.email ?? "whole agency"}</Text>
            <Text size="xsmall" color="surface.text.gray.muted">
              {`${r.source ? `from ${r.source} · ` : ""}${r.verifiedOn ? `verified ${r.verifiedOn} · ` : ""}${r.expiresOn ? `until ${r.expiresOn}` : "no expiry"} · added ${r.addedOn}`}
            </Text>
            <Button size="xsmall" variant="tertiary" isDisabled={isPending} onClick={() => setEnding(r.id)}>
              End
            </Button>
          </Box>
        ))
      )}
      <Box>
        <Button size="small" variant="secondary" icon={ACTION_ICONS.add} onClick={() => setAdding(true)}>
          Add
        </Button>
      </Box>
      {message && <Alert color={message.ok ? "positive" : "negative"} emphasis="subtle" isFullWidth isDismissible={false} description={message.message} />}
      {adding && <AddModal accountId={accountId} onClose={() => setAdding(false)} />}
      <ConfirmWithReasonModal
        isOpen={ending !== null}
        title="End this suppression"
        subtitle="The agency or email can be approached again."
        confirmText="End"
        minLength={3}
        isLoading={isPending}
        onDismiss={() => setEnding(null)}
        onConfirm={(reason) =>
          start(async () => {
            if (!ending) return;
            const r = await endSuppressionAction({ id: ending, reason });
            setMessage(r);
            setEnding(null);
            if (r.ok) router.refresh();
          })
        }
      />
    </Box>
  );
}
