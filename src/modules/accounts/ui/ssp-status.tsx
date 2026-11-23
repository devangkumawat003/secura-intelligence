"use client";

import { useRouter } from "next/navigation";
import { useId, useState, useTransition } from "react";
import { useToast } from "@/shared/kit";
import { SSP_ACCOUNT_WORDS as W } from "@/shared/ui/words";
import { setAccountReviewStatusAction } from "../server/ssp-actions";
import css from "./ssp.module.css";

type Status = "" | "qualified" | "parked" | "disqualified";

/**
 * Owner decision 31: the account's Status (Qualified / Parked / Disqualified). The status saves when it changes;
 * the reason and notes save when the box loses focus. `full` adds the notes box (side panel).
 */
export function SspStatusControl({
  accountId,
  name,
  status,
  reason,
  notes,
  hint,
  setLine,
  full = false,
}: {
  accountId: string;
  name: string;
  status: Status;
  reason: string;
  notes: string;
  hint?: string;
  setLine?: string;
  full?: boolean;
}) {
  const router = useRouter();
  const toast = useToast();
  const id = useId();
  const [pending, start] = useTransition();
  const [value, setValue] = useState<Status>(status);
  const [why, setWhy] = useState(reason);
  const [note, setNote] = useState(notes);
  // A newer status from the server (another person, or after refresh) replaces what is shown.
  const [seen, setSeen] = useState({ status, reason, notes });
  if (seen.status !== status || seen.reason !== reason || seen.notes !== notes) {
    setSeen({ status, reason, notes });
    setValue(status);
    setWhy(reason);
    setNote(notes);
  }

  const save = (next: { status?: Status; reason?: string; notes?: string }) => {
    const input = { accountId, status: next.status ?? value, reason: next.reason ?? why, notes: next.notes ?? note };
    start(async () => {
      const r = await setAccountReviewStatusAction(input);
      if (!r.ok) {
        toast(r.error, "error");
        setValue(status);
        return;
      }
      router.refresh();
    });
  };
  const showReason = value === "parked" || value === "disqualified" || why !== "";

  return (
    <div className={full ? css.full : css.compact} data-pending={pending ? "yes" : undefined}>
      <select
        id={`${id}-status`}
        className={css.select}
        data-v={value || undefined}
        value={value}
        aria-label={`${W.status} for ${name}`}
        disabled={pending}
        onChange={(e) => {
          const next = e.target.value as Status;
          setValue(next);
          save({ status: next });
        }}
      >
        <option value="">{W.selectStatus}</option>
        <option value="qualified">{W.statuses.qualified}</option>
        <option value="parked">{W.statuses.parked}</option>
        <option value="disqualified">{W.statuses.disqualified}</option>
      </select>
      {showReason ? (
        <input
          id={`${id}-reason`}
          className={css.input}
          type="text"
          value={why}
          maxLength={500}
          placeholder={W.reason}
          aria-label={`${W.reason} for ${name}`}
          onChange={(e) => setWhy(e.target.value)}
          onBlur={() => {
            if (why !== reason) save({ reason: why });
          }}
        />
      ) : null}
      {full ? (
        <textarea
          id={`${id}-notes`}
          className={css.textarea}
          rows={3}
          value={note}
          maxLength={4000}
          placeholder={W.notes}
          aria-label={`${W.notes} for ${name}`}
          onChange={(e) => setNote(e.target.value)}
          onBlur={() => {
            if (note !== notes) save({ notes: note });
          }}
        />
      ) : null}
      {setLine ? <span className={css.meta}>{setLine}</span> : null}
      {hint ? <span className={css.meta}>{hint}</span> : null}
    </div>
  );
}

/** The header's small status: a compact dropdown, and a small reason box beside it for Parked or Disqualified. */
export function SspStatusSmall({ accountId, name, status, reason, notes, setLine }: { accountId: string; name: string; status: Status; reason: string; notes: string; setLine?: string }) {
  const router = useRouter();
  const toast = useToast();
  const [pending, start] = useTransition();
  const [value, setValue] = useState<Status>(status);
  const [why, setWhy] = useState(reason);
  const [seen, setSeen] = useState({ status, reason });
  if (seen.status !== status || seen.reason !== reason) {
    setSeen({ status, reason });
    setValue(status);
    setWhy(reason);
  }
  const save = (next: { status?: Status; reason?: string }) => {
    const input = { accountId, status: next.status ?? value, reason: next.reason ?? why, notes };
    start(async () => {
      const r = await setAccountReviewStatusAction(input);
      if (!r.ok) {
        toast(r.error, "error");
        setValue(status);
        return;
      }
      router.refresh();
    });
  };
  return (
    <div className={css.small} data-pending={pending ? "yes" : undefined} title={setLine}>
      <select
        className={css.smallSelect}
        data-v={value || undefined}
        value={value}
        aria-label={`${W.status} for ${name}`}
        disabled={pending}
        onChange={(e) => {
          const next = e.target.value as Status;
          setValue(next);
          save({ status: next });
        }}
      >
        <option value="">{W.selectStatus}</option>
        <option value="qualified">{W.statuses.qualified}</option>
        <option value="parked">{W.statuses.parked}</option>
        <option value="disqualified">{W.statuses.disqualified}</option>
      </select>
      {value === "parked" || value === "disqualified" || why ? (
        <input
          className={css.smallInput}
          type="text"
          value={why}
          maxLength={500}
          placeholder={W.reason}
          aria-label={`${W.reason} for ${name}`}
          onChange={(e) => setWhy(e.target.value)}
          onBlur={() => {
            if (why !== reason) save({ reason: why });
          }}
        />
      ) : null}
    </div>
  );
}

/** Notes on the account, in the popup's key fields; saves when the box loses focus. */
export function SspNotesField({ accountId, name, status, reason, notes }: { accountId: string; name: string; status: Status; reason: string; notes: string }) {
  const router = useRouter();
  const toast = useToast();
  const [pending, start] = useTransition();
  const [note, setNote] = useState(notes);
  const [seen, setSeen] = useState(notes);
  if (seen !== notes) {
    setSeen(notes);
    setNote(notes);
  }
  return (
    <textarea
      className={css.notes}
      rows={2}
      value={note}
      maxLength={4000}
      placeholder={W.addNotes}
      aria-label={`${W.notes} for ${name}`}
      disabled={pending}
      onChange={(e) => setNote(e.target.value)}
      onBlur={() => {
        if (note === notes) return;
        start(async () => {
          const r = await setAccountReviewStatusAction({ accountId, status, reason, notes: note });
          if (!r.ok) toast(r.error, "error");
          else router.refresh();
        });
      }}
    />
  );
}
