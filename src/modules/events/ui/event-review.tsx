"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Button, Field, Modal, TextArea, kitStyles as s, useToast } from "@/shared/kit";
import { plainCaught } from "@/shared/db-errors";
import { EVENT_REVIEW_WORDS as W } from "@/shared/ui/words-v8-events";
import { keepAllEventRowsAction, keepEventRowsAction, undoEventRowsAction, type EventReviewResult } from "../server/review-actions";

/**
 * Keep / Undo leaves for event rows pending review (S-local-63). Same pattern and words as "Added automatically"
 * (S-local-51): Keep, Undo with a reason in a modal, Keep all. Each toasts its message and refreshes the page.
 */

export type EventRowRef = { kind: "appearance" | "presence"; id: string };

const refs = (row: EventRowRef) => (row.kind === "appearance" ? { appearanceIds: [row.id], presenceIds: [] } : { appearanceIds: [], presenceIds: [row.id] });

function useRun() {
  const router = useRouter();
  const toast = useToast();
  const [pending, start] = useTransition();
  const run = (call: () => Promise<EventReviewResult>, onOk?: () => void) =>
    start(async () => {
      try {
        const r = await call();
        if (r.ok) {
          toast(r.message);
          onOk?.();
          router.refresh();
        } else toast(r.message, "error");
      } catch (err) {
        toast(plainCaught(err), "error");
      }
    });
  return { pending, run };
}

function ReasonForm({ row, close }: { row: EventRowRef; close: () => void }) {
  const { pending, run } = useRun();
  const [reason, setReason] = useState("");
  const valid = reason.trim().length >= 3 && reason.trim().length <= 500;
  return (
    <form
      className={s.stack}
      onSubmit={(e) => {
        e.preventDefault();
        if (valid) run(() => undoEventRowsAction({ ...refs(row), reason: reason.trim() }), close);
      }}
      aria-busy={pending}
    >
      <Field label={W.undoModal.reason} hint={W.undoModal.reasonHint}>
        <TextArea name="reason" value={reason} onChange={(e) => setReason(e.target.value)} rows={3} minLength={3} maxLength={500} required autoFocus />
      </Field>
      <div className={s.row}>
        <button type="submit" className={s.btn} disabled={pending || !valid}>
          {W.undo}
        </button>
        <button type="button" className={s.textBtn} onClick={close} disabled={pending}>
          {W.undoModal.cancel}
        </button>
      </div>
    </form>
  );
}

/** Keep and Undo for one pending row; `label` names the row for screen readers and the Undo dialog. */
export function EventRowReview({ row, label }: { row: EventRowRef; label: string }) {
  const { pending, run } = useRun();
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: "var(--s2)", flexWrap: "wrap" }}>
      <Button onClick={() => run(() => keepEventRowsAction(refs(row)))} disabled={pending} aria-label={`${W.keep}: ${label}`}>
        {W.keep}
      </Button>
      <Modal trigger={W.undo} triggerVariant="text" title={W.undoModal.title} description={<>{label}. {W.undoModal.description}</>}>
        {(close) => <ReasonForm row={row} close={close} />}
      </Modal>
    </span>
  );
}

/** Keep all: every row pending review at one edition (approvers and admins). */
export function KeepAllEventRowsButton({ editionId, label }: { editionId: string; label: string }) {
  const { pending, run } = useRun();
  return (
    <Button variant="secondary" onClick={() => run(() => keepAllEventRowsAction({ editionId }))} disabled={pending} aria-label={`${W.keepAll}: ${label}`}>
      {W.keepAll}
    </Button>
  );
}
