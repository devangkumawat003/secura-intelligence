"use client";

import { useEffect, useState, useTransition } from "react";
import { ActionForm, Button, Field, Input, Modal, Select, Small, Stack, TextArea } from "@/shared/kit";
import { PUBLISHER_CHOICES, V7_EVENT_WORDS as W, EVENT_WORDS } from "@/shared/ui/words";
import { APPEARANCE_ROLES, PARTICIPATION_KINDS, type MeetingStatus, type ParticipationDecision, type ParticipationKind } from "../rules/vocab";
import {
  addAttendeeAction,
  addEditionAction,
  addEventAction,
  addMeetingAction,
  decideGoNoGoAction,
  searchContactsForEventAction,
  setMeetingStatusAction,
  type ContactOption,
} from "../server/v7-actions";

/** V7 Events modals and buttons (V7-6). Each form calls one server action through the kit ActionForm. */

type Owner = { id: string; name: string };
const ownerOptions = (owners: Owner[]) => owners.map((o) => ({ value: o.id, label: o.name }));
const PUBLISHERS = PUBLISHER_CHOICES.map((c) => ({ value: c.value, label: c.label }));

function SaveRow({ pending, label = W.save, close }: { pending: boolean; label?: string; close: () => void }) {
  return (
    <div style={{ display: "flex", gap: "var(--s3)", justifyContent: "flex-end", flexWrap: "wrap" }}>
      <Button variant="primary" type="submit" disabled={pending}>
        {label}
      </Button>
      <Button variant="text" onClick={close}>
        Cancel
      </Button>
    </div>
  );
}

/* ---------------- Decide Go/No-Go ---------------- */

export function DecideGoNoGoButton({
  editionId,
  owners,
  current,
  variant = "primary",
}: {
  editionId: string;
  owners: Owner[];
  current: { decision: ParticipationDecision; kind: ParticipationKind | null; ownerUserId: string | null; budget: number | null; currency: string | null; note: string | null } | null;
  variant?: "primary" | "secondary";
}) {
  return (
    <Modal trigger={W.decide} triggerVariant={variant} title={W.decide}>
      {(close) => (
        <ActionForm action={decideGoNoGoAction} onDone={close}>
          {(pending) => (
            <Stack gap={3}>
              <input type="hidden" name="editionId" value={editionId} />
              <Field label={W.col.goNoGo}>
                <Select
                  name="decision"
                  defaultValue={current?.decision ?? "undecided"}
                  options={[
                    { value: "undecided", label: W.decision.undecided },
                    { value: "go", label: W.decision.go },
                    { value: "maybe", label: W.decision.maybe },
                    { value: "no_go", label: W.decision.no_go },
                  ]}
                />
              </Field>
              <Field label={W.howTakePart}>
                <Select name="kind" defaultValue={current?.kind ?? ""} placeholder={W.undecided} options={PARTICIPATION_KINDS.map((k) => ({ value: k, label: W.kind[k] }))} />
              </Field>
              <Field label={W.ownerLabel}>
                <Select name="owner" defaultValue={current?.ownerUserId ?? ""} placeholder={W.notSet} options={ownerOptions(owners)} />
              </Field>
              <div style={{ display: "grid", gridTemplateColumns: "minmax(0, 2fr) minmax(0, 1fr)", gap: "var(--s3)" }}>
                <Field label={W.budgetLabel}>
                  <Input name="budget" type="number" min={0} step="any" inputMode="decimal" defaultValue={current?.budget ?? ""} />
                </Field>
                <Field label={W.currencyLabel}>
                  <Input name="currency" maxLength={3} defaultValue={current?.currency ?? "EUR"} />
                </Field>
              </div>
              <Field label={W.noteLabel}>
                <TextArea name="note" rows={2} maxLength={2000} defaultValue={current?.note ?? ""} />
              </Field>
              <SaveRow pending={pending} close={close} />
            </Stack>
          )}
        </ActionForm>
      )}
    </Modal>
  );
}

/* ---------------- Add event (Events list) ---------------- */

type SourceKind = "page" | "pasted_text" | "team_note";
const SOURCE_KINDS: Array<{ value: SourceKind; label: string; help: string }> = [
  { value: "page", label: W.sourcePage, help: "Paste the address of a page that names the event (speaker list, agenda, news)." },
  { value: "pasted_text", label: W.sourceText, help: "Paste text from an event app, brochure, email or PDF and say where it is from." },
  { value: "team_note", label: W.sourceNote, help: "No page at all. Say how you know; the note is saved with your name." },
];

export function AddEventButton() {
  const [kind, setKind] = useState<SourceKind>("page");
  return (
    <Modal trigger={W.addEvent} triggerVariant="primary" title={W.addEvent} description="Add a new event from where you found it. The event name must appear in that page or text.">
      {(close) => (
        <ActionForm action={addEventAction} onDone={close}>
          {(pending) => (
            <Stack gap={3}>
              <Field label={W.whereFrom} hint={SOURCE_KINDS.find((k) => k.value === kind)?.help}>
                <Select name="sourceKind" value={kind} onChange={(e) => setKind(e.currentTarget.value as SourceKind)} options={SOURCE_KINDS} />
              </Field>
              {kind === "page" ? (
                <Field label={W.pageAddress}>
                  <Input name="url" type="url" required placeholder="https://" />
                </Field>
              ) : null}
              {kind === "pasted_text" ? (
                <>
                  <Field label={W.textLabel}>
                    <TextArea name="text" rows={5} required placeholder="Paste the agenda, speaker list or email text here" />
                  </Field>
                  <Field label={W.textFrom}>
                    <Input name="capturedFrom" required placeholder="e.g. Event app agenda, printed brochure, invitation email" />
                  </Field>
                </>
              ) : null}
              {kind !== "team_note" ? (
                <Field label={W.publisher}>
                  <Select name="publisher" required defaultValue="" placeholder="Choose" options={PUBLISHERS} />
                </Field>
              ) : null}
              <Field label={W.eventName} hint="Exactly as the source writes it.">
                <Input name="eventName" required minLength={2} maxLength={300} placeholder="e.g. Infopol Xpo 2028" />
              </Field>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(120px, 1fr))", gap: "var(--s3)" }}>
                <Field label={W.year}>
                  <Input name="year" type="number" min={1990} max={2100} />
                </Field>
                <Field label={W.city}>
                  <Input name="city" maxLength={200} />
                </Field>
                <Field label={W.country}>
                  <Input name="country" maxLength={2} placeholder="e.g. BE" />
                </Field>
              </div>
              {kind === "team_note" ? (
                <Field label={W.howKnow}>
                  <TextArea name="howWeKnow" rows={3} required placeholder="e.g. Their drone unit had a stand next to ours." />
                </Field>
              ) : null}
              <SaveRow pending={pending} close={close} label={W.addEvent} />
            </Stack>
          )}
        </ActionForm>
      )}
    </Modal>
  );
}

/* ---------------- Add edition (Series record) ---------------- */

export function AddEditionButton({ seriesId, suggestedYear }: { seriesId: string; suggestedYear: number }) {
  return (
    <Modal trigger={W.addEdition} title={W.addEdition} description="Without dates the edition is Expected. With the organiser's dates it is Confirmed.">
      {(close) => (
        <ActionForm action={addEditionAction} onDone={close}>
          {(pending) => (
            <Stack gap={3}>
              <input type="hidden" name="seriesId" value={seriesId} />
              <Field label={W.year}>
                <Input name="year" type="number" min={1990} max={2100} required defaultValue={suggestedYear} />
              </Field>
              <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(150px, 1fr))", gap: "var(--s3)" }}>
                <Field label={W.startDate}>
                  <Input name="start" type="date" />
                </Field>
                <Field label={W.endDate}>
                  <Input name="end" type="date" />
                </Field>
              </div>
              <Field label={W.eventWebsite}>
                <Input name="url" type="url" placeholder="https://" />
              </Field>
              <SaveRow pending={pending} close={close} label={W.addEdition} />
            </Stack>
          )}
        </ActionForm>
      )}
    </Modal>
  );
}

/* ---------------- Contact picker ---------------- */

function ContactPicker({ onPick }: { onPick?: (c: ContactOption | null) => void }) {
  const [q, setQ] = useState("");
  const [results, setResults] = useState<ContactOption[]>([]);
  const [picked, setPicked] = useState<ContactOption | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [pending, start] = useTransition();
  useEffect(() => {
    if (picked || q.trim().length < 2) return;
    const t = setTimeout(() => {
      start(async () => {
        try {
          setError(null);
          setResults(await searchContactsForEventAction({ q }));
        } catch (err) {
          setError(err instanceof Error ? err.message : "The search did not work. Try again.");
        }
      });
    }, 250);
    return () => clearTimeout(t);
  }, [q, picked]);
  const shown = !picked && q.trim().length >= 2 ? results : [];
  const choose = (c: ContactOption | null) => {
    setPicked(c);
    onPick?.(c);
  };
  return (
    <Stack gap={2}>
      <input type="hidden" name="personId" value={picked?.id ?? ""} />
      {picked ? (
        <div style={{ display: "flex", gap: "var(--s3)", alignItems: "center", flexWrap: "wrap" }}>
          <span>
            <b>{picked.name}</b>
            {picked.accountName ? `, ${picked.accountName}` : ""}
          </span>
          <Button variant="text" onClick={() => choose(null)}>
            Change
          </Button>
        </div>
      ) : (
        <Field label={W.contactLabel}>
          <Input value={q} onChange={(e) => setQ(e.currentTarget.value)} placeholder={W.searchContact} aria-busy={pending} />
        </Field>
      )}
      {shown.length > 0 ? (
        <div role="listbox" aria-label={W.contactLabel} style={{ display: "flex", flexDirection: "column", maxHeight: 220, overflowY: "auto" }}>
          {shown.map((c) => (
            <Button key={c.id} variant="text" role="option" aria-selected={false} onClick={() => choose(c)} style={{ justifyContent: "flex-start", textAlign: "left" }}>
              {c.name}
              {c.accountName ? <Small>{`, ${c.accountName}`}</Small> : null}
            </Button>
          ))}
        </div>
      ) : null}
      {!picked && !pending && q.trim().length >= 2 && shown.length === 0 && !error ? <Small>{W.noMatches}</Small> : null}
      {error ? <Small>{error}</Small> : null}
    </Stack>
  );
}

/* ---------------- Add attendees ---------------- */

export function AddAttendeesButton({ editionId }: { editionId: string }) {
  return (
    <Modal trigger={W.addAttendees} title={W.addAttendees} description="A contact who speaks at, exhibits at or attends this edition.">
      {(close) => (
        <ActionForm action={addAttendeeAction} onDone={close}>
          {(pending) => (
            <Stack gap={3}>
              <input type="hidden" name="editionId" value={editionId} />
              <ContactPicker />
              <Field label={W.roleLabel}>
                <Select name="role" required defaultValue="attendee" options={APPEARANCE_ROLES.map((r) => ({ value: r, label: EVENT_WORDS.appearanceRoles[r] }))} />
              </Field>
              <Field label={W.topicLabel}>
                <Input name="topic" maxLength={500} />
              </Field>
              <SaveRow pending={pending} close={close} label={W.addAttendees} />
            </Stack>
          )}
        </ActionForm>
      )}
    </Modal>
  );
}

/* ---------------- Meetings ---------------- */

export function AddMeetingButton({ editionId, owners }: { editionId: string; owners: Owner[] }) {
  return (
    <Modal trigger={W.addMeeting} title={W.addMeeting} description="The meeting links to the contact and shows on the account Activity.">
      {(close) => (
        <ActionForm action={addMeetingAction} onDone={close}>
          {(pending) => (
            <Stack gap={3}>
              <input type="hidden" name="editionId" value={editionId} />
              <ContactPicker />
              <Field label={W.whenLabel}>
                <Input name="meetAt" type="datetime-local" />
              </Field>
              <Field label={W.ownerLabel}>
                <Select name="owner" defaultValue="" placeholder={W.notSet} options={ownerOptions(owners)} />
              </Field>
              <Field label={W.goalLabel}>
                <TextArea name="goal" rows={2} maxLength={1000} />
              </Field>
              <SaveRow pending={pending} close={close} label={W.addMeeting} />
            </Stack>
          )}
        </ActionForm>
      )}
    </Modal>
  );
}

export function MeetingStatusButtons({ meetingId, status }: { meetingId: string; status: MeetingStatus }) {
  const next: Array<{ status: MeetingStatus; label: string }> =
    status === "planned"
      ? [
          { status: "held", label: W.markHeld },
          { status: "cancelled", label: W.cancel },
        ]
      : [{ status: "planned", label: "Undo" }];
  return (
    <div style={{ display: "flex", gap: "var(--s2)", flexWrap: "wrap" }}>
      {next.map((n) => (
        <ActionForm key={n.status} action={setMeetingStatusAction}>
          {(pending) => (
            <>
              <input type="hidden" name="meetingId" value={meetingId} />
              <input type="hidden" name="status" value={n.status} />
              <Button variant="text" type="submit" disabled={pending}>
                {n.label}
              </Button>
            </>
          )}
        </ActionForm>
      ))}
    </div>
  );
}
