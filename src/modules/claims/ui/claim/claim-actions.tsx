"use client";

import { useState } from "react";
import {
  ActionList,
  ActionListItem,
  Alert,
  Box,
  Button,
  DatePicker,
  Divider,
  Dropdown,
  DropdownOverlay,
  SelectInput,
  Text,
  TextInput,
} from "@razorpay/blade/components";
import { ACTION_ICONS } from "@/shared/ui/action-icons";
import { AppLink } from "@/shared/ui/app-link";
import { ConfidenceBadge } from "@/shared/ui/confidence-badge";
import { ConfirmWithReasonModal } from "@/shared/ui/confirm-with-reason-modal";
import { SetByLine } from "@/shared/ui/set-by-line";
import { CONFIDENCE_WORDS, FACT_STATUS_WORDS } from "@/shared/ui/words";
import { CONFIDENCE_LABELS, type Confidence } from "../../rules/vocab";
import {
  archiveFactAction,
  mergeClaimAction,
  setConfidenceOverrideAction,
  updateTriageAction,
} from "../../server/read/actions";
import type { ClaimPageData, ClaimSummary, TeamMember, Viewer } from "../../server/read/types";
import { useClaimAction, type Feedback } from "./use-action";

/** Status words ("Proven", "Probably true", …) keyed by the stored label. */
export const CONFIDENCE_TEXT: Record<Confidence, string> = {
  confirmed: CONFIDENCE_WORDS.confirmed.label,
  likely: CONFIDENCE_WORDS.likely.label,
  unverified: CONFIDENCE_WORDS.unverified.label,
  contradicted: CONFIDENCE_WORDS.contradicted.label,
};
export const STATUS_TEXT = FACT_STATUS_WORDS;

export function FeedbackAlert({ feedback }: { feedback: Feedback }) {
  if (!feedback) return null;
  return <Alert color={feedback.tone} emphasis="subtle" isFullWidth isDismissible={false} description={feedback.text} />;
}

function Select({
  label,
  value,
  options,
  onChange,
  isDisabled,
  helpText,
}: {
  label: string;
  value: string;
  options: { value: string; title: string }[];
  onChange: (v: string) => void;
  isDisabled?: boolean;
  helpText?: string;
}) {
  return (
    <Dropdown selectionType="single">
      <SelectInput
        label={label}
        value={value}
        isDisabled={isDisabled}
        helpText={helpText}
        onChange={({ values }) => {
          const v = values[0];
          if (v) onChange(v);
        }}
      />
      <DropdownOverlay>
        <ActionList>
          {options.map((o) => (
            <ActionListItem key={o.value} title={o.title} value={o.value} />
          ))}
        </ActionList>
      </DropdownOverlay>
    </Dropdown>
  );
}

// ---------------------------------------------------------------------------
// Follow-up: owner (default me), next step, due date, one "Mark checked" button
// ---------------------------------------------------------------------------

const NO_OWNER = "none";

function isoToLocalDate(iso: string | null): Date | null {
  if (!iso) return null;
  const [y, m, d] = iso.split("-").map(Number);
  if (!y || !m || !d) return null;
  return new Date(y, m - 1, d);
}
function localDateToIso(date: Date | null): string | null {
  if (!date) return null;
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}

export function FollowUpPanel({ claim, team, viewer }: { claim: ClaimPageData; team: TeamMember[]; viewer: Viewer }) {
  const [owner, setOwner] = useState(claim.ownerId ?? viewer.id);
  const [nextAction, setNextAction] = useState(claim.nextAction ?? "");
  const [dueDate, setDueDate] = useState<Date | null>(isoToLocalDate(claim.dueDateIso));
  const [isSettingAside, setIsSettingAside] = useState(false);
  const { run, isPending, feedback } = useClaimAction();
  const isArchived = claim.status === "archived";

  const ownerOptions = [
    { value: NO_OWNER, title: "Nobody yet" },
    ...team.map((m) => ({ value: m.id, title: m.id === viewer.id ? `${m.name} (you)` : m.name })),
  ];
  if (!team.some((m) => m.id === viewer.id)) ownerOptions.push({ value: viewer.id, title: "You" });
  if (claim.ownerId && claim.ownerId !== viewer.id && !team.some((m) => m.id === claim.ownerId)) {
    ownerOptions.push({ value: claim.ownerId, title: claim.ownerName ?? "Current owner" });
  }

  const save = () =>
    run(() =>
      updateTriageAction({
        claimId: claim.id,
        ownerId: owner === NO_OWNER ? null : owner,
        nextAction: nextAction.trim() || null,
        dueDate: localDateToIso(dueDate),
        status: "reviewed",
      }),
    );

  return (
    <Box display="flex" flexDirection="column" gap="spacing.4">
      <Text size="small" color="surface.text.gray.muted">
        {`Now: ${STATUS_TEXT[claim.status]}${claim.ownerName ? ` · ${claim.ownerId === viewer.id ? "yours" : `with ${claim.ownerName}`}` : ""}`}
      </Text>
      <Select label="Who follows this up" value={owner} options={ownerOptions} onChange={setOwner} />
      <TextInput
        label="Next step"
        placeholder="e.g. Find the agency's press release"
        value={nextAction}
        maxCharacters={500}
        onChange={({ value }) => setNextAction(value ?? "")}
      />
      <DatePicker label="By when" selectionType="single" value={dueDate} onChange={(d) => setDueDate(d instanceof Date ? d : null)} />
      <Button icon={isArchived ? ACTION_ICONS.undo : claim.status === "reviewed" ? ACTION_ICONS.save : ACTION_ICONS.accept} variant="primary" isFullWidth isLoading={isPending} onClick={save}>
        {isArchived ? "Bring it back as checked" : claim.status === "reviewed" ? "Save" : "Mark checked"}
      </Button>
      {!isArchived && (
        <Box>
          <Button icon={ACTION_ICONS.setAside} variant="tertiary" size="small" isDisabled={isPending} onClick={() => setIsSettingAside(true)}>
            Set aside as not relevant
          </Button>
        </Box>
      )}
      <FeedbackAlert feedback={feedback} />
      <ConfirmWithReasonModal
        confirmIcon={ACTION_ICONS.setAside}
        isOpen={isSettingAside}
        title="Not relevant — why?"
        subtitle="It leaves every list. You can bring it back later."
        reasonLabel="Why isn't it relevant?"
        reasonHelp="One short line, e.g. “Not about drones”."
        confirmText="Set aside"
        isLoading={isPending}
        onDismiss={() => setIsSettingAside(false)}
        onConfirm={(reason) => run(() => archiveFactAction({ claimId: claim.id, reason }), () => setIsSettingAside(false))}
      />
    </Box>
  );
}

// ---------------------------------------------------------------------------
// Set by hand: approver/admin only
// ---------------------------------------------------------------------------

const CLEAR = "clear";

export function SetByHandPanel({ claim, viewer }: { claim: ClaimPageData; viewer: Viewer }) {
  const [choice, setChoice] = useState<string>(claim.override ?? CLEAR);
  const [isOpen, setIsOpen] = useState(false);
  const { run, isPending, feedback } = useClaimAction();
  const unchanged = choice === (claim.override ?? CLEAR);

  return (
    <Box display="flex" flexDirection="column" gap="spacing.4">
      <Text size="small" color="surface.text.gray.muted">
        {claim.override
          ? `Set by hand to “${CONFIDENCE_TEXT[claim.override]}”. The sources say: ${CONFIDENCE_TEXT[claim.computedConfidence]}.`
          : `The status comes from the sources: ${CONFIDENCE_TEXT[claim.computedConfidence]}. Set it by hand only when you know better than the sources.`}
      </Text>
      {claim.overrideSetBy && (
        <SetByLine who={claim.overrideSetBy.who} when={claim.overrideSetBy.when} reason={claim.overrideSetBy.reason} />
      )}
      <Select
        label="Status"
        value={choice}
        isDisabled={!viewer.canOverride}
        options={[
          { value: CLEAR, title: "From the sources (not by hand)" },
          ...CONFIDENCE_LABELS.map((c) => ({ value: c, title: CONFIDENCE_TEXT[c] })),
        ]}
        onChange={setChoice}
      />
      <Box>
        <Button icon={choice === CLEAR ? ACTION_ICONS.undo : ACTION_ICONS.edit} variant="secondary" isDisabled={!viewer.canOverride || unchanged} onClick={() => setIsOpen(true)}>
          {choice === CLEAR ? "Go back to the sources…" : "Set by hand…"}
        </Button>
      </Box>
      <FeedbackAlert feedback={feedback} />
      <ConfirmWithReasonModal
        confirmIcon={choice === CLEAR ? ACTION_ICONS.undo : ACTION_ICONS.edit}
        isOpen={isOpen}
        title={choice === CLEAR ? "Let the sources decide again?" : `Set to “${CONFIDENCE_TEXT[choice as Confidence] ?? choice}” by hand?`}
        subtitle="Everyone sees that a person set this, with your name and reason."
        confirmText={choice === CLEAR ? "Use the sources" : "Set by hand"}
        isLoading={isPending}
        onDismiss={() => setIsOpen(false)}
        onConfirm={(reason) =>
          run(
            () =>
              setConfidenceOverrideAction({
                claimId: claim.id,
                override: choice === CLEAR ? null : (choice as Confidence),
                reason,
              }),
            () => setIsOpen(false),
          )
        }
      />
    </Box>
  );
}

// ---------------------------------------------------------------------------
// Same fact entered twice? Combine. A person decides; never automatic.
// ---------------------------------------------------------------------------

type Pending = { loserId: string; winnerId: string; text: string } | null;

export function CombinePanel({ claim }: { claim: ClaimPageData }) {
  const [pending, setPending] = useState<Pending>(null);
  const { run, isPending, feedback } = useClaimAction();
  const isArchived = claim.status === "archived";

  return (
    <Box display="flex" flexDirection="column" gap="spacing.4">
      <Text size="small" color="surface.text.gray.muted">
        These look like the same fact entered twice: same agency, same kind of fact, same month. Combining moves all
        proof to the one you keep and sets the other aside. Different kinds of facts are never combined.
      </Text>
      {claim.duplicates.map((d: ClaimSummary, i) => (
        <Box key={d.id} display="flex" flexDirection="column" gap="spacing.3">
          {i > 0 && <Divider />}
          <AppLink href={`/claims/${d.id}`} size="small">
            {d.sentence}
          </AppLink>
          <Box display="flex" gap="spacing.3" alignItems="center" flexWrap="wrap">
            <ConfidenceBadge confidence={d.confidence} computed={d.computedConfidence} isManual={d.isManual} disputed={d.disputed} size="xsmall" />
            <Text size="xsmall" color="surface.text.gray.muted">
              {`${d.evidenceCount} proof${d.evidenceCount === 1 ? "" : "s"} · ${STATUS_TEXT[d.status]}`}
            </Text>
          </Box>
          <Box display="flex" gap="spacing.3" flexWrap="wrap">
            <Button
              icon={ACTION_ICONS.accept}
              variant="secondary"
              size="small"
              isDisabled={isArchived}
              onClick={() => setPending({ loserId: d.id, winnerId: claim.id, text: "Keep this fact and move that one's proof here?" })}
            >
              Keep this one
            </Button>
            <Button
              icon={ACTION_ICONS.accept}
              variant="tertiary"
              size="small"
              isDisabled={isArchived}
              onClick={() => setPending({ loserId: claim.id, winnerId: d.id, text: "Keep that fact and move this one's proof there?" })}
            >
              Keep that one
            </Button>
          </Box>
        </Box>
      ))}
      <FeedbackAlert feedback={feedback} />
      <ConfirmWithReasonModal
        confirmIcon={ACTION_ICONS.accept}
        isOpen={pending !== null}
        title={pending?.text ?? "Combine these facts?"}
        subtitle="All proof moves to the fact you keep; the other is set aside with a pointer to it."
        reasonLabel="Why are they the same?"
        confirmText="Combine"
        isLoading={isPending}
        onDismiss={() => setPending(null)}
        onConfirm={(reason) => {
          if (!pending) return;
          run(() => mergeClaimAction({ loserId: pending.loserId, winnerId: pending.winnerId, reason }), () => setPending(null));
        }}
      />
    </Box>
  );
}
