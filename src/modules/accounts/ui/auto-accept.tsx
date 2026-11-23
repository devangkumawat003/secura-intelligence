"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { AiMark, Button, Field, Modal, Small, TextArea, kitStyles as s, useToast } from "@/shared/kit";
import { plainCaught } from "@/shared/db-errors";
import { AUTO_ACCEPT_WORDS as W } from "@/shared/ui/words";
import { REVIEW_COUNT_WORDS } from "@/shared/ui/words-review-counts";
import {
  keepAllAutoAcceptAction,
  keepAutoAcceptItemAction,
  undoAllAutoAcceptAction,
  undoAutoAcceptItemAction,
  type AutoAcceptActionResult,
} from "../server/auto-accept-actions";
import type { AutoAcceptItemKind } from "../server/auto-accept-queries";

/**
 * Keep / Undo leaves for "Added automatically" (owner decision 23, boards V8_AccOverview, V8_PendingReview,
 * V8_Leads). Each calls one server action, toasts its message and refreshes so a decided item disappears.
 * Undo asks for a reason in a modal; a person's Keep or Undo is final.
 */

const KW = REVIEW_COUNT_WORDS.auto;

type ItemRef = { accountId: string; batchId: string; kind: AutoAcceptItemKind; refId: string };

function useRun() {
  const router = useRouter();
  const toast = useToast();
  const [pending, start] = useTransition();
  const run = (call: () => Promise<AutoAcceptActionResult>, onOk?: () => void) =>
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

/**
 * One call per item, in order; stops at the first refusal (decision 30: the same fact from 9 pages is one row, so one
 * Keep or Undo decides all its items). The reply is the last item's message, or the refusal.
 */
async function eachItem(items: readonly ItemRef[], call: (item: ItemRef) => Promise<AutoAcceptActionResult>): Promise<AutoAcceptActionResult> {
  let last: AutoAcceptActionResult | null = null;
  for (const item of items) {
    last = await call(item);
    if (!last.ok) return last;
  }
  return last ?? { ok: true, message: "" };
}

/** Keep one item, or every item of one grouped fact. */
export function KeepItemButton({ item, items, label }: { item?: ItemRef; items?: readonly ItemRef[]; label: string }) {
  const { pending, run } = useRun();
  const all = items ?? (item ? [item] : []);
  return (
    <Button onClick={() => run(() => eachItem(all, keepAutoAcceptItemAction))} disabled={pending || all.length === 0} aria-label={`${W.keep}: ${label}`}>
      {W.keep}
    </Button>
  );
}

/** Keep all: every pending batch of the account. Final, so it asks first (remediation plan Phase 5 item 5). */
export function KeepAllButton({ accountId, accountName, variant = "secondary" }: { accountId: string; accountName: string; variant?: "secondary" | "text" }) {
  return (
    <Modal trigger={W.keepAll} triggerVariant={variant} triggerTitle={`${W.keepAll}: ${accountName}`} title={KW.keepAllTitle} description={KW.keepAllBody(accountName)}>
      {(close) => <KeepAllConfirm accountId={accountId} close={close} />}
    </Modal>
  );
}

function KeepAllConfirm({ accountId, close }: { accountId: string; close: () => void }) {
  const { pending, run } = useRun();
  return (
    <div className={s.row}>
      <button type="button" className={s.btn} disabled={pending} aria-busy={pending} onClick={() => run(() => keepAllAutoAcceptAction({ accountId }), close)} autoFocus>
        {KW.keepAllConfirm}
      </button>
      <button type="button" className={s.textBtn} onClick={close} disabled={pending}>
        {KW.cancel}
      </button>
    </div>
  );
}

function ReasonForm({ submit, label, close }: { submit: (reason: string) => Promise<AutoAcceptActionResult>; label: string; close: () => void }) {
  const { pending, run } = useRun();
  const [reason, setReason] = useState("");
  const valid = reason.trim().length >= 3 && reason.trim().length <= 500;
  return (
    <form
      className={s.stack}
      onSubmit={(e) => {
        e.preventDefault();
        if (valid) run(() => submit(reason.trim()), close);
      }}
      aria-busy={pending}
    >
      <Field label={W.undoModal.reason} hint={W.undoModal.reasonHint}>
        <TextArea name="reason" value={reason} onChange={(e) => setReason(e.target.value)} rows={3} minLength={3} maxLength={500} required autoFocus />
      </Field>
      <div className={s.row}>
        <button type="submit" className={s.btn} disabled={pending || !valid}>
          {label}
        </button>
        <button type="button" className={s.textBtn} onClick={close} disabled={pending}>
          {W.undoModal.cancel}
        </button>
      </div>
    </form>
  );
}

/** Undo one item, or every item of one grouped fact, with a reason (text button opening a modal). */
export function UndoItemButton({ item, items, label }: { item?: ItemRef; items?: readonly ItemRef[]; label: string }) {
  const all = items ?? (item ? [item] : []);
  return (
    <Modal trigger={W.undo} triggerVariant="text" title={W.undoModal.titleItem} description={<>{label}. {W.undoModal.descriptionItem}</>}>
      {(close) => <ReasonForm label={W.undo} close={close} submit={(reason) => eachItem(all, (i) => undoAutoAcceptItemAction({ ...i, reason }))} />}
    </Modal>
  );
}

/** Undo all: every pending batch of the account, with one reason. */
export function UndoAllButton({ accountId }: { accountId: string }) {
  return (
    <Modal trigger={W.undoAll} triggerVariant="text" title={W.undoModal.titleAll} description={W.undoModal.descriptionAll}>
      {(close) => <ReasonForm label={W.undoAll} close={close} submit={(reason) => undoAllAutoAcceptAction({ accountId, reason })} />}
    </Modal>
  );
}

/** Leads list: "AI Qualified automatically, 17 Nov 2026" + Undo while the MQL is pending review. */
export function AutoQualifiedLine({ day, undo }: { day: string; undo: { accountId: string; batchId: string; leadId: string; accountName: string } | null }) {
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: "var(--s2)", flexWrap: "wrap" }}>
      <Small>
        <AiMark /> {W.leads.qualified(day)}
      </Small>
      {undo ? <UndoItemButton item={{ accountId: undo.accountId, batchId: undo.batchId, kind: "lead", refId: undo.leadId }} label={`${W.kinds.lead}: ${undo.accountName}`} /> : null}
    </span>
  );
}
