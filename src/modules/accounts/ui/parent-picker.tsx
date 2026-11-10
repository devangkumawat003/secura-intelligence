"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  Alert,
  Badge,
  Box,
  Button,
  Modal,
  ModalBody,
  ModalFooter,
  ModalHeader,
  Spinner,
  Text,
  TextArea,
  TextInput,
} from "@razorpay/blade/components";
import { ACTION_ICONS } from "@/shared/ui/action-icons";
import { PARENT_WORDS as W } from "@/shared/ui/words";
import { searchParentCandidatesAction, setParentAction, type ParentCandidate } from "../server/parent-actions";
import type { AccountRef } from "../server/types";

/**
 * FR-ACCT-2: "Change" / "Set parent account" on the account page. Approver or
 * admin only (the button is hidden for members; the RPC refuses them anyway).
 */
export function ParentPicker({ accountId, parent }: { accountId: string; parent: AccountRef | null }) {
  const [open, setOpen] = useState(false);
  const [done, setDone] = useState<string | null>(null);
  return (
    <>
      <Button size="small" variant="tertiary" icon={ACTION_ICONS.edit} onClick={() => { setDone(null); setOpen(true); }}>
        {parent ? W.change : W.setParent}
      </Button>
      {done && (
        <Text size="small" color="feedback.text.positive.intense">
          {done}
        </Text>
      )}
      {open && (
        <ParentModal
          accountId={accountId}
          parent={parent}
          onClose={() => setOpen(false)}
          onDone={(message) => {
            setOpen(false);
            setDone(message);
          }}
        />
      )}
    </>
  );
}

function ParentModal({
  accountId,
  parent,
  onClose,
  onDone,
}: {
  accountId: string;
  parent: AccountRef | null;
  onClose: () => void;
  onDone: (message: string) => void;
}) {
  const router = useRouter();
  const [q, setQ] = useState("");
  const [found, setFound] = useState<{ q: string; rows: ParentCandidate[] } | null>(null);
  const [searching, setSearching] = useState(false);
  const [picked, setPicked] = useState<ParentCandidate | null>(null);
  const [reason, setReason] = useState("");
  const [touched, setTouched] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isPending, start] = useTransition();
  const reasonOk = reason.trim().length >= 5;
  // Only the answer to what is in the box now (a shorter query shows nothing).
  const results = found && found.q === q.trim() ? found.rows : null;

  // Search as the person types (short pause), ignoring answers to older queries.
  useEffect(() => {
    const query = q.trim();
    if (query.length < 2) return;
    let live = true;
    const t = setTimeout(() => {
      setSearching(true);
      searchParentCandidatesAction({ accountId, q: query })
        .then((rows) => live && setFound({ q: query, rows }))
        .catch(() => live && setError("Could not search. Try again."))
        .finally(() => live && setSearching(false));
    }, 250);
    return () => {
      live = false;
      clearTimeout(t);
    };
  }, [q, accountId]);

  function save(parentId: string | null) {
    setError(null);
    start(async () => {
      const r = await setParentAction({ accountId, parentId, reason: reason.trim() });
      if (!r.ok) {
        setError(r.message);
        return;
      }
      router.refresh();
      onDone(r.message);
    });
  }

  return (
    <Modal isOpen onDismiss={onClose} size="medium" accessibilityLabel={W.modalTitle}>
      <ModalHeader title={W.modalTitle} subtitle={W.modalHint} />
      <ModalBody>
        <Box display="flex" flexDirection="column" gap="spacing.5">
          <Box display="flex" gap="spacing.2" alignItems="center" flexWrap="wrap">
            <Text size="small" color="surface.text.gray.muted">
              {parent ? W.current : W.none}
            </Text>
            {parent && (
              <Text size="small" weight="semibold">
                {parent.name}
              </Text>
            )}
          </Box>

          <Box display="flex" flexDirection="column" gap="spacing.3">
            <TextInput
              label={W.searchLabel}
              placeholder={W.searchPlaceholder}
              value={q}
              onChange={({ value }) => {
                setQ(value ?? "");
                setPicked(null);
              }}
              trailing={searching ? <Spinner size="medium" accessibilityLabel="Searching" /> : undefined}
            />
            {results && results.length === 0 && !searching && (
              <Text size="small" color="surface.text.gray.muted">
                {W.noResults}
              </Text>
            )}
            {results && results.length > 0 && (
              <Box display="flex" flexDirection="column" gap="spacing.2" maxHeight="280px" overflowY="auto">
                {results.map((r) => {
                  const isPicked = picked?.id === r.id;
                  const isCurrent = parent?.id === r.id;
                  return (
                    <Box
                      key={r.id}
                      display="flex"
                      justifyContent="space-between"
                      alignItems="center"
                      gap="spacing.3"
                      padding="spacing.3"
                      borderWidth="thin"
                      borderRadius="medium"
                      borderColor={isPicked ? "interactive.border.primary.default" : "surface.border.gray.muted"}
                    >
                      <Box minWidth="0px" display="flex" flexDirection="column">
                        <Text size="small" weight="semibold">
                          {r.name}
                        </Text>
                        {r.detail && (
                          <Text size="xsmall" color="surface.text.gray.muted">
                            {r.detail}
                          </Text>
                        )}
                      </Box>
                      {isCurrent ? (
                        <Badge size="small" color="neutral">
                          {W.current}
                        </Badge>
                      ) : (
                        <Button
                          size="small"
                          variant={isPicked ? "secondary" : "tertiary"}
                          icon={ACTION_ICONS.accept}
                          onClick={() => setPicked(isPicked ? null : r)}
                          accessibilityLabel={`Choose ${r.name}`}
                        >
                          {isPicked ? "Chosen" : "Choose"}
                        </Button>
                      )}
                    </Box>
                  );
                })}
              </Box>
            )}
          </Box>

          <TextArea
            label={W.reasonLabel}
            necessityIndicator="required"
            helpText={W.reasonHelp}
            value={reason}
            maxCharacters={500}
            numberOfLines={2}
            onChange={({ value }) => setReason(value ?? "")}
            onBlur={() => setTouched(true)}
            validationState={touched && !reasonOk ? "error" : "none"}
            errorText="Say why, in at least 5 characters."
          />
          {error && <Alert color="negative" emphasis="subtle" isDismissible={false} isFullWidth description={error} />}
        </Box>
      </ModalBody>
      <ModalFooter>
        <Box display="flex" justifyContent="space-between" gap="spacing.3" flexWrap="wrap">
          {parent ? (
            <Button variant="tertiary" color="negative" icon={ACTION_ICONS.remove} isDisabled={isPending || !reasonOk} onClick={() => save(null)}>
              {W.remove}
            </Button>
          ) : (
            <Box />
          )}
          <Box display="flex" gap="spacing.3">
            <Button variant="tertiary" onClick={onClose} isDisabled={isPending}>
              {W.cancel}
            </Button>
            <Button variant="primary" icon={ACTION_ICONS.save} isLoading={isPending} isDisabled={!picked || !reasonOk} onClick={() => picked && save(picked.id)}>
              {W.save}
            </Button>
          </Box>
        </Box>
      </ModalFooter>
    </Modal>
  );
}
