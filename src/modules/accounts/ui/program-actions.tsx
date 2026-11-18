"use client";

import { ActionForm, Field, Input, Modal, Select, TextArea, kitStyles as s } from "@/shared/kit";
import { PROGRAM_WORDS as W } from "@/shared/ui/words";
import { addProgramAction, endProgramAction } from "../server/program-actions";

/**
 * S-local-44: Related accounts › Add program (approver/admin). The person picks
 * the account that runs the program and the Initiative fact on this account
 * that proves it. The AI never links.
 */
export function AddProgramButton({
  accountId,
  facts,
  names,
}: {
  accountId: string;
  facts: { id: string; title: string; label: string }[];
  names: string[];
}) {
  const listId = `program-names-${accountId}`;
  return (
    <Modal trigger={W.add} title={W.addTitle} description={W.addBody} triggerVariant="text">
      {(close) =>
        facts.length === 0 ? (
          <div className={s.stack}>
            <p>{W.noFact}</p>
            <div className={s.row}>
              <button type="button" className={s.btn} onClick={close}>
                Close
              </button>
            </div>
          </div>
        ) : (
          <ActionForm action={addProgramAction} onDone={close} className={s.stack}>
            {(pending) => (
              <>
                <input type="hidden" name="memberId" value={accountId} />
                <Field label={W.programAccount} hint={W.programAccountHint}>
                  <Input name="programName" list={listId} required minLength={2} maxLength={300} autoComplete="off" />
                </Field>
                <datalist id={listId}>
                  {names.map((n) => (
                    <option key={n} value={n} />
                  ))}
                </datalist>
                <Field label={W.proof} hint={W.proofHint}>
                  <Select
                    name="claimId"
                    required
                    defaultValue={facts.length === 1 ? facts[0]?.id : ""}
                    options={facts.map((f) => ({ value: f.id, label: `${f.title} (${f.label})` }))}
                    placeholder="Choose a fact"
                  />
                </Field>
                <Field label={W.reason}>
                  <TextArea name="reason" maxLength={500} rows={2} />
                </Field>
                <div className={s.row}>
                  <button type="submit" className={s.primary} disabled={pending}>
                    {W.addOk}
                  </button>
                  <button type="button" className={s.btn} onClick={close}>
                    Cancel
                  </button>
                </div>
              </>
            )}
          </ActionForm>
        )
      }
    </Modal>
  );
}

/** Ends a program link (a force that left). The link stays in History; nothing is deleted. */
export function EndProgramButton({ relationshipId, accountId, name }: { relationshipId: string; accountId: string; name: string }) {
  return (
    <Modal trigger={W.end} title={W.endTitle(name)} triggerVariant="text">
      {(close) => (
        <ActionForm action={endProgramAction} onDone={close} className={s.stack}>
          {(pending) => (
            <>
              <input type="hidden" name="relationshipId" value={relationshipId} />
              <input type="hidden" name="accountId" value={accountId} />
              <Field label={W.endDate}>
                <Input name="until" type="date" required />
              </Field>
              <Field label={W.endReason}>
                <TextArea name="reason" required minLength={5} maxLength={500} rows={2} />
              </Field>
              <div className={s.row}>
                <button type="submit" className={s.primary} disabled={pending}>
                  {W.endOk}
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
