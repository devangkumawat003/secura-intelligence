"use client";

import type { ReactNode } from "react";
import { ActionForm, ChoiceList, Field, Modal, Select, Selection, TextArea, kitStyles as s } from "@/shared/kit";
import { BLOCK_REASON_WORDS, V7_CONTACT_WORDS as W } from "@/shared/ui/words";
import { contactsCsv, type ContactCsvRow } from "../rules/contacts";
import { CONTACT_STATUSES, type ContactStatus } from "../rules/vocab";
import { blockContactAction, setContactStatusAction, verifyJobFromContactAction } from "../server/contact-actions";

/** Confirm status (board V7_Contact): the four statuses + optional reason → set_contact_status / add_contact. */
export function ConfirmStatusButton({
  personId,
  accountId,
  championId,
  current,
  aiProposed,
  aiAnswerId,
  variant = "primary",
}: {
  personId: string;
  accountId: string;
  championId: string | null;
  current: ContactStatus | null;
  aiProposed: ContactStatus | null;
  aiAnswerId: string | null;
  variant?: "primary" | "secondary" | "text";
}) {
  const preset = current ?? aiProposed ?? undefined;
  return (
    <Modal trigger={W.confirmStatus} triggerVariant={variant} title={W.confirmTitle} description={W.statusHelp}>
      {(close) => (
        <ActionForm
          action={(fd) => {
            // Confirming the AI's own proposal records its research_answer (origin ai).
            if (aiAnswerId && !current && fd.get("status") === aiProposed) fd.set("researchAnswerId", aiAnswerId);
            return setContactStatusAction(fd);
          }}
          onDone={close}
          className={s.stack}
        >
          {(pending) => (
            <>
              <input type="hidden" name="personId" value={personId} />
              <input type="hidden" name="accountId" value={accountId} />
              {championId ? <input type="hidden" name="championId" value={championId} /> : null}
              <ChoiceList
                name="status"
                defaultValue={preset}
                choices={CONTACT_STATUSES.map((v) => ({ value: v, label: W.status[v], description: W.statusChoiceHelp[v] }))}
              />
              <Field label={W.confirmReason}>
                <TextArea name="reason" rows={2} maxLength={500} />
              </Field>
              <div className={s.row}>
                <button type="submit" className={s.primary} disabled={pending}>
                  {W.confirmSave}
                </button>
                <button type="button" className={s.btn} onClick={close}>
                  Cancel
                </button>
              </div>
            </>
          )}
        </ActionForm>
      )}
    </Modal>
  );
}

export type VerifyJobFact = { id: string; text: string; pageDate: string | null; counts: boolean };

/**
 * Verify job (S-local-61): pick a fact (Role last confirmed = its page date) or "Checked today"
 * with a note on where. Undated facts are listed as not usable.
 */
export function VerifyJobButton({ employmentId, facts }: { employmentId: string; facts: VerifyJobFact[] }) {
  const dated = facts.filter((f) => f.pageDate);
  const undated = facts.filter((f) => !f.pageDate);
  const choices = [
    ...dated.map((f) => ({ value: f.id, label: W.verifyFromFact(f.pageDate ?? ""), description: f.counts ? f.text : `${f.text} · ${W.verifyFactOld}` })),
    { value: "today", label: W.verifyCheckedToday, description: W.verifyCheckedTodayHelp },
  ];
  return (
    <Modal trigger={W.verifyJob} triggerVariant="secondary" title={W.verifyJobTitle} description={W.verifyJobHelp}>
      {(close) => (
        <ActionForm action={verifyJobFromContactAction} onDone={close} className={s.stack}>
          {(pending) => (
            <>
              <input type="hidden" name="employmentId" value={employmentId} />
              <ChoiceList name="choice" defaultValue={dated.find((f) => f.counts)?.id} choices={choices} />
              {undated.length ? <span className={s.small}>{`${undated.length} × ${W.verifyFactUndated}`}</span> : null}
              <Field label={W.verifyWhere}>
                <TextArea name="note" rows={2} maxLength={500} />
              </Field>
              <div className={s.row}>
                <button type="submit" className={s.primary} disabled={pending}>
                  {W.verifySave}
                </button>
                <button type="button" className={s.btn} onClick={close}>
                  Cancel
                </button>
              </div>
            </>
          )}
        </ActionForm>
      )}
    </Modal>
  );
}

const REASONS = Object.keys(BLOCK_REASON_WORDS) as Array<keyof typeof BLOCK_REASON_WORDS>;

/** Block (soft) the person, with a reason (blocking module, owner decision 6). */
export function BlockContactButton({ personId, label }: { personId: string; label: string }) {
  return (
    <Modal trigger={W.block} title={W.blockTitle}>
      {(close) => (
        <ActionForm action={blockContactAction} onDone={close} className={s.stack}>
          {(pending) => (
            <>
              <input type="hidden" name="personId" value={personId} />
              <input type="hidden" name="label" value={label} />
              <Field label={W.blockReason}>
                <Select name="reason" required defaultValue="" placeholder="" options={REASONS.map((r) => ({ value: r, label: BLOCK_REASON_WORDS[r] }))} />
              </Field>
              <Field label={W.blockNote}>
                <TextArea name="note" rows={2} maxLength={500} />
              </Field>
              <div className={s.row}>
                <button type="submit" className={s.primary} disabled={pending}>
                  {W.blockSave}
                </button>
                <button type="button" className={s.btn} onClick={close}>
                  Cancel
                </button>
              </div>
            </>
          )}
        </ActionForm>
      )}
    </Modal>
  );
}

/** Row selection with the bulk bar: Export the selected rows as CSV (professional fields only). */
export function ContactsSelection({ children, rows }: { children: ReactNode; rows: Array<ContactCsvRow & { key: string }> }) {
  return (
    <Selection
      bulk={(ids, clear) => (
        <button
          type="button"
          className={s.btn}
          onClick={() => {
            const picked = rows.filter((r) => ids.includes(r.key));
            const blob = new Blob([contactsCsv(picked)], { type: "text/csv;charset=utf-8" });
            const url = URL.createObjectURL(blob);
            const a = document.createElement("a");
            a.href = url;
            a.download = "contacts.csv";
            a.click();
            URL.revokeObjectURL(url);
            clear();
          }}
        >
          {W.export}
        </button>
      )}
    >
      {children}
    </Selection>
  );
}
