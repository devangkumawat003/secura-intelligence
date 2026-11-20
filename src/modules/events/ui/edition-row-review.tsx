"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Button, Field, Modal, TextArea, kitStyles as s, useToast } from "@/shared/kit";
import { plainCaught } from "@/shared/db-errors";
import { EVENT_REVIEW_WORDS as W } from "@/shared/ui/words-v8-events";
import { keepEditionRowsAction, undoEditionRowsAction } from "../server/detail-actions";
import type { EventReviewResult } from "../server/review-actions";

/**
 * Keep / Undo for a size figure (S-local-90) or an event detail (S-local-93) research added: the same leaf, words and
 * reason modal as the S-local-63 event rows (`event-review.tsx`). A person's Keep or Undo is final.
 */
export type EditionRowRef = { kind: "figure" | "detail"; id: string };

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

function ReasonForm({ row, close }: { row: EditionRowRef; close: () => void }) {
  const { pending, run } = useRun();
  const [reason, setReason] = useState("");
  const valid = reason.trim().length >= 3 && reason.trim().length <= 500;
  return (
    <form
      className={s.stack}
      onSubmit={(e) => {
        e.preventDefault();
        if (valid) run(() => undoEditionRowsAction({ kind: row.kind, ids: [row.id], reason: reason.trim() }), close);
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

export function EditionRowReview({ row, label }: { row: EditionRowRef; label: string }) {
  const { pending, run } = useRun();
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: "var(--s2)", flexWrap: "wrap" }}>
      <Button onClick={() => run(() => keepEditionRowsAction({ kind: row.kind, ids: [row.id] }))} disabled={pending} aria-label={`${W.keep}: ${label}`}>
        {W.keep}
      </Button>
      <Modal trigger={W.undo} triggerVariant="text" title={W.undoModal.title} description={<>{label}. {W.undoModal.description}</>}>
        {(close) => <ReasonForm row={row} close={close} />}
      </Modal>
    </span>
  );
}
