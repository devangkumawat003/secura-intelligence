"use client";

import { useEffect, useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import {
  ActionList,
  ActionListItem,
  Alert,
  Badge,
  Box,
  Button,
  Dropdown,
  DropdownButton,
  DropdownOverlay,
  Modal,
  ModalBody,
  ModalFooter,
  ModalHeader,
  SelectInput,
  Text,
  TextArea,
  Tooltip,
  TooltipInteractiveWrapper,
} from "@razorpay/blade/components";
import { ACTION_ICONS } from "@/shared/ui/action-icons";
import { DoneCard } from "@/shared/ui/done-card";
import { requestNavCountsRefresh } from "@/shared/ui/nav-refresh";
import { BLOCK_REASON_WORDS, BLOCK_STRENGTH_WORDS, BLOCK_TARGET_WORDS } from "@/shared/ui/words";
import { targetLabel, type ActiveBlock, type BlockTarget } from "../rules/target";
import { BLOCK_REASONS, blockedByLine, type BlockReason, type BlockStrength } from "../rules/vocab";
import { blockAction, getActiveBlockAction, unblockAction } from "../server/actions";

export type { ActiveBlock, BlockTarget } from "../rules/target";

type Size = "small" | "medium";

/** "Blocked" (notice) / "Never" (negative) chip, with who/when/why on hover. */
export function BlockChip({ block, size = "small" }: { block: NonNullable<ActiveBlock>; size?: Size }) {
  const word = BLOCK_STRENGTH_WORDS[block.strength];
  const line = blockedByLine({ blockedByName: block.blockedByName ?? null, blockedAt: block.blockedAt ?? null, reason: block.reason ?? null });
  return (
    <Tooltip content={`${line.charAt(0).toUpperCase()}${line.slice(1)}. ${word.hint}`}>
      <TooltipInteractiveWrapper>
        <Badge size={size} color={block.strength === "never" ? "negative" : "notice"}>
          {word.label}
        </Badge>
      </TooltipInteractiveWrapper>
    </Tooltip>
  );
}

/** Small modal: required reason + optional note, then Block / Never. */
function BlockModal({
  isOpen,
  target,
  strength,
  initialReason,
  isLoading,
  error,
  onConfirm,
  onDismiss,
}: {
  isOpen: boolean;
  target: BlockTarget;
  strength: BlockStrength;
  initialReason: BlockReason | null;
  isLoading: boolean;
  error: string | null;
  onConfirm: (reason: BlockReason, note: string) => void;
  onDismiss: () => void;
}) {
  const [reason, setReason] = useState<BlockReason | null>(initialReason);
  const [note, setNote] = useState("");
  const [touched, setTouched] = useState(false);
  const word = BLOCK_STRENGTH_WORDS[strength];
  const label = targetLabel(target);
  const title = strength === "never" ? `Never show “${label}” again?` : `Block “${label}”?`;

  return (
    <Modal isOpen={isOpen} onDismiss={onDismiss} size="small" accessibilityLabel={title}>
      <ModalHeader title={title} subtitle={`${BLOCK_TARGET_WORDS[target.kind]} · ${word.hint}`} />
      <ModalBody>
        <Box display="flex" flexDirection="column" gap="spacing.4">
          <Dropdown selectionType="single">
            <SelectInput
              label="Why?"
              necessityIndicator="required"
              isRequired
              placeholder="Pick a reason"
              value={reason ?? undefined}
              validationState={touched && !reason ? "error" : "none"}
              errorText="Pick a reason."
              onChange={({ values }) => {
                const v = BLOCK_REASONS.find((r) => r === values[0]);
                setReason(v ?? null);
              }}
            />
            <DropdownOverlay>
              <ActionList>
                {BLOCK_REASONS.map((r) => (
                  <ActionListItem key={r} value={r} title={BLOCK_REASON_WORDS[r]} />
                ))}
              </ActionList>
            </DropdownOverlay>
          </Dropdown>
          <TextArea
            label="Note (optional)"
            value={note}
            onChange={({ value }) => setNote(value ?? "")}
            numberOfLines={2}
            maxCharacters={500}
          />
          {error && <Alert color="negative" emphasis="subtle" isFullWidth isDismissible={false} description={error} />}
        </Box>
      </ModalBody>
      <ModalFooter>
        <Box display="flex" justifyContent="flex-end" gap="spacing.3">
          <Button variant="tertiary" onClick={onDismiss} isDisabled={isLoading}>
            Cancel
          </Button>
          <Button
            variant="primary"
            icon={strength === "never" ? ACTION_ICONS.never : ACTION_ICONS.block}
            isLoading={isLoading}
            onClick={() => {
              setTouched(true);
              if (reason) onConfirm(reason, note.trim());
            }}
          >
            {word.action}
          </Button>
        </Box>
      </ModalFooter>
    </Modal>
  );
}

/**
 * "Block" / "Never" menu for a person, organisation, name spelling or
 * website, plus the current state chip and Unblock (owner decision 6).
 * `current` = the page's own reading of the active block; leave it out
 * (undefined) and the button looks it up itself.
 */
export function BlockButton({ target, current, size = "small" }: { target: BlockTarget; current?: ActiveBlock; size?: Size }) {
  const router = useRouter();
  const [loaded, setLoaded] = useState<ActiveBlock | undefined>(undefined);
  const [version, setVersion] = useState(0);
  const [modal, setModal] = useState<BlockStrength | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();
  const selfLoading = current === undefined;
  const targetKey = JSON.stringify(target);

  useEffect(() => {
    if (!selfLoading) return;
    let live = true;
    void getActiveBlockAction(JSON.parse(targetKey) as BlockTarget).then((r) => {
      if (live && r.ok) setLoaded(r.block);
    });
    return () => {
      live = false;
    };
  }, [selfLoading, targetKey, version]);

  const block: ActiveBlock | undefined = selfLoading ? loaded : current;

  function after(message: string) {
    setModal(null);
    setError(null);
    setDone(message);
    setVersion((v) => v + 1);
    requestNavCountsRefresh();
    router.refresh();
  }

  function confirm(strength: BlockStrength, reason: BlockReason, note: string) {
    setError(null);
    startTransition(async () => {
      const r = await blockAction({ target, strength, reason, note: note || undefined });
      if (r.ok) after(r.message);
      else setError(r.message);
    });
  }

  function unblock(blockId: string) {
    setError(null);
    startTransition(async () => {
      const r = await unblockAction({ blockId });
      if (r.ok) after(r.message);
      else setError(r.message);
    });
  }

  if (done) {
    return (
      <Box maxWidth="480px">
        <DoneCard message={done} onGone={() => setDone(null)} />
      </Box>
    );
  }
  if (block === undefined) return null; // still looking it up

  const reasonOf = (b: ActiveBlock) => BLOCK_REASONS.find((r) => r === b?.reason) ?? null;

  return (
    <Box display="flex" flexDirection="column" gap="spacing.2">
      {block ? (
        <Box display="flex" alignItems="center" gap="spacing.2" flexWrap="wrap">
          <BlockChip block={block} size={size} />
          <Button
            variant="tertiary"
            size="small"
            icon={block.strength === "never" ? ACTION_ICONS.block : ACTION_ICONS.never}
            isDisabled={isPending}
            onClick={() => setModal(block.strength === "never" ? "block" : "never")}
          >
            {block.strength === "never" ? "Change to Block" : "Change to Never"}
          </Button>
          <Button variant="tertiary" size="small" icon={ACTION_ICONS.unblock} isLoading={isPending} onClick={() => unblock(block.blockId)}>
            Unblock
          </Button>
        </Box>
      ) : (
        <Box>
          <Dropdown>
            <DropdownButton variant="tertiary" size={size} icon={ACTION_ICONS.block} isDisabled={isPending}>
              Block
            </DropdownButton>
            <DropdownOverlay>
              <ActionList>
                {(["block", "never"] as const).map((s) => (
                  <ActionListItem
                    key={s}
                    value={s}
                    title={BLOCK_STRENGTH_WORDS[s].action}
                    description={BLOCK_STRENGTH_WORDS[s].hint}
                    intent={s === "never" ? "negative" : undefined}
                    onClick={() => setModal(s)}
                  />
                ))}
              </ActionList>
            </DropdownOverlay>
          </Dropdown>
        </Box>
      )}
      {error && !modal && (
        <Text size="small" color="feedback.text.negative.intense">
          {error}
        </Text>
      )}
      {modal && (
        <BlockModal
          key={modal}
          isOpen
          target={target}
          strength={modal}
          initialReason={block ? reasonOf(block) : null}
          isLoading={isPending}
          error={error}
          onConfirm={(reason, note) => confirm(modal, reason, note)}
          onDismiss={() => {
            setModal(null);
            setError(null);
          }}
        />
      )}
    </Box>
  );
}
