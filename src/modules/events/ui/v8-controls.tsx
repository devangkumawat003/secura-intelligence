"use client";

import { useState, useTransition } from "react";
import { ActionForm, Button, Checkbox, Field, Input, Modal, Stack, useToast } from "@/shared/kit";
import { EVENTS_V8_WORDS as W } from "@/shared/ui/words-v8-events";
import { EVENT_SEGMENTS, type EventSegment, type ParticipationDecision } from "../rules/vocab";
import { setAttendingAction, setEditionDetailsAction, setSeriesSegmentsAction } from "../server/v8-actions";
import st from "./events-v8.module.css";
import st9 from "./events-v9.module.css";

/** Attending: Not set / Yes / Maybe / No on a card or the edition header (S-local-60). */
export function AttendingSelect({ editionId, decision, disabled }: { editionId: string; decision: ParticipationDecision; disabled?: boolean }) {
  const [value, setValue] = useState<ParticipationDecision>(decision);
  const [pending, start] = useTransition();
  const toast = useToast();
  const order: ParticipationDecision[] = ["undecided", "go", "maybe", "no_go"];
  return (
    <label className={st.attending}>
      <span className={st.small}>{W.attending}</span>
      <select
        className={st.attendingSelect}
        value={value}
        disabled={disabled || pending}
        data-v={value}
        onChange={(e) => {
          const next = e.target.value as ParticipationDecision;
          const before = value;
          setValue(next);
          start(async () => {
            const r = await setAttendingAction({ editionId, decision: next });
            if (r.ok) toast(r.message ?? W.attendingSaved);
            else {
              setValue(before);
              toast(r.error, "error");
            }
          });
        }}
      >
        {order.map((d) => (
          <option key={d} value={d}>
            {W.attendingChoice[d]}
          </option>
        ))}
      </select>
    </label>
  );
}

/** Edit details: venue, organiser email, call for speakers, and the series' segment. */
export function EditDetailsButton({
  editionId,
  seriesId,
  current,
  icon,
}: {
  /** A square pen button (the event page, owner 10 Dec 2026) instead of the text button. */
  icon?: boolean;
  editionId: string;
  seriesId: string;
  current: {
    venue: string | null;
    organiserEmail: string | null;
    cfsDeadline: string | null;
    cfsUrl: string | null;
    /** The tags shown: set by hand, else from the accounts present (S-local-106). */
    segments: EventSegment[];
    segmentsFromAccounts?: EventSegment[];
    /** "Set by hand by X on date." when a person set them; null when they follow the accounts. */
    segmentsSetBy?: string | null;
  };
}) {
  return (
    <Modal
      trigger={
        icon ? (
          <>
            <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" strokeLinejoin="round" aria-hidden="true">
              <path d="M4 20h4L19 9l-4-4L4 16v4z" />
              <path d="M13.5 6.5l4 4" />
            </svg>
            <span className={st9.visuallyHidden}>{W.editDetails}</span>
          </>
        ) : (
          W.editDetails
        )
      }
      triggerVariant={icon ? "secondary" : "text"}
      triggerTitle={icon ? W.editDetails : undefined}
      triggerClassName={icon ? st9.iconBtn : undefined}
      title={W.editDetails}
    >
      {(close) => (
        <ActionForm action={setEditionDetailsAction} onDone={close}>
          {(pending) => (
            <Stack gap={3}>
              <input type="hidden" name="editionId" value={editionId} />
              <input type="hidden" name="seriesId" value={seriesId} />
              <input type="hidden" name="segmentsShown" value={current.segments.join(",")} />
              <fieldset style={{ border: 0, padding: 0, margin: 0 }}>
                <legend className={st.small}>{W.segmentLabel}</legend>
                <div style={{ display: "flex", gap: "var(--s4)" }}>
                  {EVENT_SEGMENTS.map((s) => (
                    <Checkbox key={s} name={`segment_${s}`} label={W.segments[s]} defaultChecked={current.segments.includes(s)} />
                  ))}
                </div>
                <span className={st.small}>{W.segmentHelp}</span>
                {current.segmentsSetBy ? (
                  <span className={st.small} style={{ display: "flex", gap: "var(--s3)", alignItems: "center", flexWrap: "wrap" }}>
                    {current.segmentsSetBy} {W.segmentFromAccounts((current.segmentsFromAccounts ?? []).map((x) => W.segments[x]).join(", "))}
                    <ResetSegmentsButton seriesId={seriesId} onDone={close} />
                  </span>
                ) : null}
              </fieldset>
              <Field label={W.venue}>
                <Input name="venue" maxLength={200} defaultValue={current.venue ?? ""} />
              </Field>
              <Field label={W.organiserEmail} hint={W.organiserEmailHelp}>
                <Input name="organiserEmail" type="email" maxLength={254} defaultValue={current.organiserEmail ?? ""} />
              </Field>
              <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 1fr) minmax(0, 2fr)", gap: "var(--s3)" }}>
                <Field label={W.cfsDeadline}>
                  <Input name="cfsDeadline" type="date" defaultValue={current.cfsDeadline ?? ""} />
                </Field>
                <Field label={W.cfsUrl}>
                  <Input name="cfsUrl" type="url" placeholder="https://" defaultValue={current.cfsUrl ?? ""} />
                </Field>
              </div>
              <div style={{ display: "flex", gap: "var(--s3)", justifyContent: "flex-end" }}>
                <Button variant="primary" type="submit" disabled={pending}>
                  {W.save}
                </Button>
                <Button variant="text" onClick={close}>
                  {W.cancel}
                </Button>
              </div>
            </Stack>
          )}
        </ActionForm>
      )}
    </Modal>
  );
}

/** Reset: the tags follow the accounts present again (S-local-106). */
export function ResetSegmentsButton({ seriesId, onDone }: { seriesId: string; onDone?: () => void }) {
  const [pending, start] = useTransition();
  const toast = useToast();
  return (
    <Button
      variant="text"
      disabled={pending}
      onClick={() =>
        start(async () => {
          const r = await setSeriesSegmentsAction({ seriesId, segments: null });
          if (r.ok) {
            toast(r.message ?? W.segmentsReset);
            onDone?.();
          } else toast(r.error, "error");
        })
      }
    >
      {W.segmentReset}
    </Button>
  );
}

/** DFR / SSP toggles on a card: shows the tags (from the accounts present unless set by hand); a click sets them by hand (S-local-60, S-local-106). */
export function SegmentToggles({ seriesId, segments }: { seriesId: string; segments: EventSegment[] }) {
  const [value, setValue] = useState<EventSegment[]>(segments);
  const [pending, start] = useTransition();
  const toast = useToast();
  return (
    <span className={st.tags} role="group" aria-label={W.segmentLabel} title={W.segmentHelp}>
      {EVENT_SEGMENTS.map((s) => {
        const on = value.includes(s);
        return (
          <button
            key={s}
            type="button"
            className={st.segToggle}
            data-seg={s}
            aria-pressed={on}
            disabled={pending}
            onClick={() => {
              const before = value;
              const next = on ? value.filter((x) => x !== s) : [...value, s];
              setValue(next);
              start(async () => {
                const r = await setSeriesSegmentsAction({ seriesId, segments: next });
                if (r.ok) toast(r.message ?? W.segmentsSaved);
                else {
                  setValue(before);
                  toast(r.error, "error");
                }
              });
            }}
          >
            {W.segments[s]}
          </button>
        );
      })}
    </span>
  );
}
