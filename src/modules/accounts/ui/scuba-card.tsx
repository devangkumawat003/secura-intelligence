"use client";

import { useState, useTransition } from "react";
import {
  Alert,
  Badge,
  Box,
  Button,
  Divider,
  Modal,
  ModalBody,
  ModalFooter,
  ModalHeader,
  Radio,
  RadioGroup,
  Text,
  TextArea,
  TextInput,
  Tooltip,
  TooltipInteractiveWrapper,
} from "@razorpay/blade/components";
import { ACTION_ICONS } from "@/shared/ui/action-icons";
import { DoneCard } from "@/shared/ui/done-card";
import { FieldHelp, type FieldHelpContent } from "@/shared/ui/field-help";
import { SCUBA_PART_WORDS, SCUBA_RATING_WORDS, SCUBA_TIER_WORDS, SETTINGS_WORDS } from "@/shared/ui/words";
import type { ScubaPart, ScubaValue } from "../rules/scuba";
import { recheckAllScoresAction, recheckScoreAction, setScubaPartAction, setWayInAction, type ScubaActionResult } from "../server/scuba-actions";
import type { ResearchStatus, ScubaPartView, ScubaView } from "../server/types";
import { ResearchStatusChip } from "./research-status-chip";
import { REVIEW_LABELS } from "./review/labels";

const RATING_COLOR = { 3: "positive", 2: "information", 1: "notice", 0: "neutral" } as const;
const RATINGS: ScubaValue[] = [3, 2, 1, 0];

const SCUBA_HELP: FieldHelpContent = {
  title: "SCUBA score",
  intro: "Five parts, each High (3), Med-High (2), Med (1) or Low (0). Each is suggested from proven facts; a part set by hand always wins.",
  items: (Object.keys(SCUBA_PART_WORDS) as ScubaPart[]).map((p) => SCUBA_PART_WORDS[p]),
};

const partHelp = (part: ScubaPart): FieldHelpContent => ({
  title: SCUBA_PART_WORDS[part].label,
  items: [{ label: SCUBA_PART_WORDS[part].label, hint: SCUBA_PART_WORDS[part].hint }],
});

function RatingChip({ value }: { value: ScubaValue | null }) {
  if (value === null) {
    return (
      <Badge size="small" color="neutral">
        Not checked yet
      </Badge>
    );
  }
  return (
    <Badge size="small" color={RATING_COLOR[value]}>
      {SCUBA_RATING_WORDS[value]}
    </Badge>
  );
}

export function TierText({ tier, total }: { tier: number | null; total: number | null }) {
  if (tier !== 1 && tier !== 2 && tier !== 3) {
    return (
      <Text size="small" color="surface.text.gray.muted">
        Not scored yet
      </Text>
    );
  }
  const words = SCUBA_TIER_WORDS[tier];
  return (
    <Tooltip content={words.hint}>
      <TooltipInteractiveWrapper>
        <Text size="medium" weight="semibold">
          {`${words.label}${total === null ? "" : ` · ${total}/15`}`}
        </Text>
      </TooltipInteractiveWrapper>
    </Tooltip>
  );
}

function useScubaAction() {
  const [isPending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const run = (call: () => Promise<ScubaActionResult>, onDone: (message: string) => void) => {
    setError(null);
    start(async () => {
      const r = await call();
      if (r.ok) onDone(r.message);
      else setError(r.message);
    });
  };
  return { run, isPending, error };
}

function ErrorAlert({ message }: { message: string | null }) {
  if (!message) return null;
  return <Alert color="negative" emphasis="subtle" isFullWidth isDismissible={false} description={message} />;
}

// ---------------------------------------------------------------------------
// Set one part
// ---------------------------------------------------------------------------

function SetPartModal({
  accountId,
  row,
  onClose,
  onDone,
}: {
  accountId: string;
  row: ScubaPartView;
  onClose: () => void;
  onDone: (message: string) => void;
}) {
  const [value, setValue] = useState<ScubaValue | null>(row.value);
  const [reason, setReason] = useState(row.setByHand?.reason ?? "");
  const [touched, setTouched] = useState(false);
  const { run, isPending, error } = useScubaAction();
  const words = SCUBA_PART_WORDS[row.part];
  const reasonOk = reason.trim().length >= 3;

  return (
    <Modal isOpen onDismiss={onClose} size="small" accessibilityLabel={`Set ${words.label}`}>
      <ModalHeader title={`Set ${words.label}`} subtitle={words.hint} />
      <ModalBody>
        <Box display="flex" flexDirection="column" gap="spacing.5">
          <Box display="flex" flexDirection="column" gap="spacing.1">
            <Text size="small" color="surface.text.gray.muted">
              {`Suggested from facts: ${row.suggestedValue === null ? "not checked yet" : SCUBA_RATING_WORDS[row.suggestedValue]}`}
            </Text>
            {row.suggestedReason && (
              <Text size="small" color="surface.text.gray.muted">
                {row.suggestedReason}
              </Text>
            )}
          </Box>
          <RadioGroup
            label="Rating"
            necessityIndicator="required"
            value={value === null ? "" : String(value)}
            onChange={({ value: v }) => setValue(Number(v) as ScubaValue)}
          >
            {RATINGS.map((r) => (
              <Radio key={r} value={String(r)}>
                {SCUBA_RATING_WORDS[r]}
              </Radio>
            ))}
          </RadioGroup>
          <TextArea
            label="Why"
            necessityIndicator="required"
            placeholder="e.g. Budget line seen in the council minutes"
            value={reason}
            maxCharacters={500}
            numberOfLines={2}
            onChange={({ value: v }) => setReason(v ?? "")}
            onBlur={() => setTouched(true)}
            validationState={touched && !reasonOk ? "error" : "none"}
            errorText="Say why you set it."
          />
          <Text size="small" color="surface.text.gray.muted">
            A part set by hand is never changed automatically.
          </Text>
          <ErrorAlert message={error} />
        </Box>
      </ModalBody>
      <ModalFooter>
        <Box display="flex" justifyContent="space-between" gap="spacing.3" flexWrap="wrap">
          {row.setByHand ? (
            <Button
              variant="tertiary"
              icon={ACTION_ICONS.accept}
              isDisabled={isPending}
              onClick={() => run(() => setScubaPartAction({ mode: "clear", accountId, part: row.part }), onDone)}
            >
              Use the suggestion
            </Button>
          ) : (
            <Box />
          )}
          <Box display="flex" gap="spacing.3">
            <Button variant="tertiary" onClick={onClose} isDisabled={isPending}>
              Cancel
            </Button>
            <Button
              variant="primary"
              icon={ACTION_ICONS.edit}
              isLoading={isPending}
              isDisabled={value === null || !reasonOk}
              onClick={() => {
                if (value === null) return;
                run(() => setScubaPartAction({ mode: "set", accountId, part: row.part, value, reason: reason.trim() }), onDone);
              }}
            >
              Set by hand
            </Button>
          </Box>
        </Box>
      </ModalFooter>
    </Modal>
  );
}

// ---------------------------------------------------------------------------
// Way in + next step
// ---------------------------------------------------------------------------

function WayInModal({
  accountId,
  pathIn,
  nextStep,
  onClose,
  onDone,
}: {
  accountId: string;
  pathIn: string | null;
  nextStep: string | null;
  onClose: () => void;
  onDone: (message: string) => void;
}) {
  const [way, setWay] = useState(pathIn ?? "");
  const [next, setNext] = useState(nextStep ?? "");
  const { run, isPending, error } = useScubaAction();
  return (
    <Modal isOpen onDismiss={onClose} size="small" accessibilityLabel="Way in and next step">
      <ModalHeader title="Way in and next step" />
      <ModalBody>
        <Box display="flex" flexDirection="column" gap="spacing.5">
          <TextArea
            label="Way in"
            placeholder="e.g. Warm intro from the Lisbon fire brigade's drone lead"
            helpText="Who or what can get us in the door."
            value={way}
            maxCharacters={500}
            numberOfLines={3}
            onChange={({ value }) => setWay(value ?? "")}
          />
          <TextInput
            label="Next step"
            placeholder="e.g. Meet the drone unit lead; propose a pilot at Santarém"
            helpText="One short line."
            value={next}
            maxCharacters={300}
            onChange={({ value }) => setNext(value ?? "")}
          />
          <ErrorAlert message={error} />
        </Box>
      </ModalBody>
      <ModalFooter>
        <Box display="flex" justifyContent="flex-end" gap="spacing.3">
          <Button variant="tertiary" onClick={onClose} isDisabled={isPending}>
            Cancel
          </Button>
          <Button
            variant="primary"
            icon={ACTION_ICONS.save}
            isLoading={isPending}
            onClick={() => run(() => setWayInAction({ accountId, pathIn: way, nextStep: next }), onDone)}
          >
            Save
          </Button>
        </Box>
      </ModalFooter>
    </Modal>
  );
}

// ---------------------------------------------------------------------------
// The card
// ---------------------------------------------------------------------------

type Dialog = { kind: "part"; row: ScubaPartView } | { kind: "wayIn" } | null;
type Done = { key: string; message: string } | null;

function PartRow({
  row,
  done,
  onSet,
  onGone,
}: {
  row: ScubaPartView;
  done: string | null;
  onSet: () => void;
  onGone: () => void;
}) {
  const words = SCUBA_PART_WORDS[row.part];
  return (
    <Box display="flex" flexDirection="column" gap="spacing.2" paddingY="spacing.3">
      <Box display="flex" alignItems="center" justifyContent="space-between" gap="spacing.3" flexWrap="wrap">
        <Box display="flex" alignItems="center" gap="spacing.2">
          <Text size="medium" weight="semibold">
            {words.label}
          </Text>
          <FieldHelp field={words.label} help={partHelp(row.part)} />
          <RatingChip value={row.value} />
          {row.setByHand && (
            <Badge size="xsmall" color="neutral" emphasis="intense">
              Set by hand
            </Badge>
          )}
        </Box>
        <Button variant="tertiary" size="small" icon={ACTION_ICONS.edit} onClick={onSet} accessibilityLabel={`Set ${words.label}`}>
          Set
        </Button>
      </Box>
      {row.reason && <Text size="small">{row.reason}</Text>}
      {row.setByHand && (
        <Text size="xsmall" color="surface.text.gray.muted">
          {`Set by hand by ${row.setByHand.by}${row.setByHand.on ? ` on ${row.setByHand.on}` : ""}.${
            row.suggestedValue === null ? "" : ` Suggested from facts: ${SCUBA_RATING_WORDS[row.suggestedValue]}.`
          }`}
        </Text>
      )}
      {done && <DoneCard message={done} onGone={onGone} />}
    </Box>
  );
}

/** SCUBA card on the account page (owner decision 7). */
export function ScubaCard({
  accountId,
  scuba,
  hasFacts = true,
  researchStatus = "researched",
}: {
  accountId: string;
  scuba: ScubaView | null;
  /** No accepted fact yet: show "Not researched yet" instead of a tier. */
  hasFacts?: boolean;
  researchStatus?: ResearchStatus;
}) {
  const [dialog, setDialog] = useState<Dialog>(null);
  const [done, setDone] = useState<Done>(null);
  const { run, isPending, error } = useScubaAction();

  if (!scuba) {
    return (
      <Alert
        color="information"
        emphasis="subtle"
        isDismissible={false}
        isFullWidth
        description="Set the agency type to score this agency."
      />
    );
  }

  const finish = (key: string) => (message: string) => {
    setDialog(null);
    setDone({ key, message });
  };
  const doneFor = (key: string) => (done?.key === key ? done.message : null);
  const clearDone = () => setDone(null);

  return (
    <Box display="flex" flexDirection="column" gap="spacing.3">
      <Box display="flex" alignItems="center" justifyContent="space-between" gap="spacing.3" flexWrap="wrap">
        <Box display="flex" alignItems="center" gap="spacing.2" minWidth="0px">
          {hasFacts ? (
            <TierText tier={scuba.tier} total={scuba.total} />
          ) : (
            <ResearchStatusChip status={researchStatus} size="small" />
          )}
          <FieldHelp field="SCUBA score" help={SCUBA_HELP} />
        </Box>
        <Button
          variant="secondary"
          size="small"
          icon={ACTION_ICONS.refresh}
          isLoading={isPending}
          onClick={() => run(() => recheckScoreAction({ accountId }), finish("recheck"))}
        >
          Re-check score
        </Button>
      </Box>
      {!hasFacts && (
        <Text size="small" color="surface.text.gray.muted">
          {REVIEW_LABELS.notResearchedHint}
        </Text>
      )}
      <Text size="xsmall" color="surface.text.gray.muted">
        {scuba.checkedOn ? `Checked against the facts on ${scuba.checkedOn}.` : "Not checked against the facts yet. Use Re-check score."}
      </Text>
      <ErrorAlert message={error} />
      {doneFor("recheck") && <DoneCard message={doneFor("recheck") ?? ""} onGone={clearDone} />}

      <Box display="flex" flexDirection="column">
        {scuba.parts.map((row, i) => (
          <Box key={row.part}>
            {i > 0 && <Divider />}
            <PartRow
              row={row}
              done={doneFor(row.part)}
              onSet={() => setDialog({ kind: "part", row })}
              onGone={clearDone}
            />
          </Box>
        ))}
      </Box>

      <Divider />
      <Box display="flex" flexDirection="column" gap="spacing.3" paddingTop="spacing.2">
        <Box display="flex" justifyContent="space-between" alignItems="center" gap="spacing.3">
          <Text size="medium" weight="semibold">
            Way in and next step
          </Text>
          <Button variant="tertiary" size="small" icon={ACTION_ICONS.edit} onClick={() => setDialog({ kind: "wayIn" })}>
            Edit
          </Button>
        </Box>
        <Box display="flex" flexDirection="column" gap="spacing.1">
          <Text size="xsmall" color="surface.text.gray.muted">
            Way in
          </Text>
          <Text size="small" color={scuba.pathIn ? undefined : "surface.text.gray.muted"}>
            {scuba.pathIn ?? "Not set yet"}
          </Text>
        </Box>
        <Box display="flex" flexDirection="column" gap="spacing.1">
          <Text size="xsmall" color="surface.text.gray.muted">
            Next step
          </Text>
          <Text size="small" color={scuba.nextStep ? undefined : "surface.text.gray.muted"}>
            {scuba.nextStep ?? "Not set yet"}
          </Text>
        </Box>
        {doneFor("wayIn") && <DoneCard message={doneFor("wayIn") ?? ""} onGone={clearDone} />}
      </Box>

      {dialog?.kind === "part" && (
        <SetPartModal accountId={accountId} row={dialog.row} onClose={() => setDialog(null)} onDone={finish(dialog.row.part)} />
      )}
      {dialog?.kind === "wayIn" && (
        <WayInModal
          accountId={accountId}
          pathIn={scuba.pathIn}
          nextStep={scuba.nextStep}
          onClose={() => setDialog(null)}
          onDone={finish("wayIn")}
        />
      )}
    </Box>
  );
}

/** Settings › Scores: re-check every agency. */
export function RecheckAllScores() {
  const { run, isPending, error } = useScubaAction();
  const [done, setDone] = useState<string | null>(null);
  return (
    <Box display="flex" flexDirection="column" gap="spacing.4">
      <Text size="small">{SETTINGS_WORDS.scoringHint}</Text>
      <Text size="small" color="surface.text.gray.muted">
        {SETTINGS_WORDS.tiers}
      </Text>
      <Box>
        <Button variant="secondary" icon={ACTION_ICONS.refresh} isLoading={isPending} onClick={() => run(() => recheckAllScoresAction(), setDone)}>
          {SETTINGS_WORDS.recalculate}
        </Button>
      </Box>
      <ErrorAlert message={error} />
      {done && <DoneCard message={done} onGone={() => setDone(null)} />}
    </Box>
  );
}
