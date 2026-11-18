"use client";

import { useState } from "react";
import { Button } from "@/shared/kit";
import k from "@/shared/kit/kit.module.css";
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
import c from "../claims.module.css";

/** Status words ("Proven", "Probably true", …) keyed by the stored label. */
export const CONFIDENCE_TEXT: Record<Confidence, string> = {
  verified: CONFIDENCE_WORDS.verified.label,
  likely: CONFIDENCE_WORDS.likely.label,
  single_weak_source: CONFIDENCE_WORDS.single_weak_source.label,
  sources_disagree: CONFIDENCE_WORDS.sources_disagree.label,
};
export const STATUS_TEXT = FACT_STATUS_WORDS;

export function FeedbackAlert({ feedback }: { feedback: Feedback }) {
  if (!feedback) return null;
  return (
    <p className={feedback.tone === "positive" ? c.feedbackOk : c.feedbackBad} role={feedback.tone === "positive" ? "status" : "alert"}>
      {feedback.text}
    </p>
  );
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
    <label className={k.field}>
      <span className={k.small}>{label}</span>
      <select className={k.control} value={value} disabled={isDisabled} onChange={(e) => e.target.value && onChange(e.target.value)}>
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.title}
          </option>
        ))}
      </select>
      {helpText ? <span className={k.small}>{helpText}</span> : null}
    </label>
  );
}

// ---------------------------------------------------------------------------
// Follow-up: owner (default me), next step, due date, one "Mark checked" button
// ---------------------------------------------------------------------------

const NO_OWNER = "none";


export function FollowUpPanel({ claim, team, viewer }: { claim: ClaimPageData; team: TeamMember[]; viewer: Viewer }) {
  const [owner, setOwner] = useState(claim.ownerId ?? viewer.id);
  const [nextAction, setNextAction] = useState(claim.nextAction ?? "");
  const [dueDate, setDueDate] = useState<string>(claim.dueDateIso ?? "");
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
        dueDate: dueDate || null,
        status: "reviewed",
      }),
    );

  return (
    <div className={c.panel}>
      <p className={k.muted}>
        {`Now: ${STATUS_TEXT[claim.status]}${claim.ownerName ? ` · ${claim.ownerId === viewer.id ? "yours" : `with ${claim.ownerName}`}` : ""}`}
      </p>
      <Select label="Who follows this up" value={owner} options={ownerOptions} onChange={setOwner} />
      <label className={k.field}>
        <span className={k.small}>Next step</span>
        <input
          className={k.control}
          placeholder="e.g. Find the agency's press release"
          value={nextAction}
          maxLength={500}
          onChange={(e) => setNextAction(e.target.value)}
        />
      </label>
      <label className={k.field}>
        <span className={k.small}>By when</span>
        <input className={k.control} type="date" value={dueDate} onChange={(e) => setDueDate(e.target.value)} />
      </label>
      <Button variant="primary" className={c.full} disabled={isPending} aria-busy={isPending} onClick={save}>
        {isArchived ? "Bring it back as checked" : claim.status === "reviewed" ? "Save" : "Mark checked"}
      </Button>
      {!isArchived && (
        <div>
          <Button variant="text" disabled={isPending} onClick={() => setIsSettingAside(true)}>
            Set aside as not relevant
          </Button>
        </div>
      )}
      <FeedbackAlert feedback={feedback} />
      <ConfirmWithReasonModal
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
    </div>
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
    <div className={c.panel}>
      <p className={k.muted}>
        {claim.override
          ? `Set by hand to “${CONFIDENCE_TEXT[claim.override]}”. The sources say: ${CONFIDENCE_TEXT[claim.computedConfidence]}.`
          : `The status comes from the sources: ${CONFIDENCE_TEXT[claim.computedConfidence]}. Set it by hand only when you know better than the sources.`}
      </p>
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
      <div>
        <Button variant="secondary" disabled={!viewer.canOverride || unchanged} onClick={() => setIsOpen(true)}>
          {choice === CLEAR ? "Go back to the sources…" : "Set by hand…"}
        </Button>
      </div>
      <FeedbackAlert feedback={feedback} />
      <ConfirmWithReasonModal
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
    </div>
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
    <div className={c.panel}>
      <p className={k.muted}>
        These look like the same fact entered twice: same agency, same kind of fact, same month. Combining moves all
        proof to the one you keep and sets the other aside. Different kinds of facts are never combined.
      </p>
      {claim.duplicates.map((d: ClaimSummary, i) => (
        <div key={d.id} className={c.item} style={i === 0 ? { paddingTop: 0 } : undefined}>
          <AppLink href={`/claims/${d.id}`} size="small">
            {d.sentence}
          </AppLink>
          <div className={c.wrap}>
            <ConfidenceBadge confidence={d.confidence} computed={d.computedConfidence} isManual={d.isManual} disputed={d.disputed} size="xsmall" />
            <span className={k.small}>
              {`${d.evidenceCount} proof${d.evidenceCount === 1 ? "" : "s"}, ${STATUS_TEXT[d.status]}`}
            </span>
          </div>
          <div className={c.wrap}>
            <Button
              variant="secondary"
              disabled={isArchived}
              onClick={() => setPending({ loserId: d.id, winnerId: claim.id, text: "Keep this fact and move that one's proof here?" })}
            >
              Keep this one
            </Button>
            <Button
              variant="text"
              disabled={isArchived}
              onClick={() => setPending({ loserId: claim.id, winnerId: d.id, text: "Keep that fact and move this one's proof there?" })}
            >
              Keep that one
            </Button>
          </div>
        </div>
      ))}
      <FeedbackAlert feedback={feedback} />
      <ConfirmWithReasonModal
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
    </div>
  );
}
