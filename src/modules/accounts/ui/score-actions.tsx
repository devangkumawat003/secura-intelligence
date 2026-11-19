"use client";

import { useRouter } from "next/navigation";
import { useTransition } from "react";
import { ActionForm, Button, Field, Modal, Select, TextArea, kitStyles as s, useToast } from "@/shared/kit";
import { plainCaught } from "@/shared/db-errors";
import { SCORE_CARD_WORDS as W } from "@/shared/ui/words";
import { recheckScoreAction, setTierByHandAction } from "../server/score-actions";

/** Re-check score: runs Fit + Intent for this account now (same path as the nightly scoring). */
export function RecheckScoreButton({ accountId }: { accountId: string }) {
  const router = useRouter();
  const toast = useToast();
  const [pending, start] = useTransition();
  return (
    <Button
      variant="text"
      disabled={pending}
      aria-busy={pending}
      onClick={() =>
        start(async () => {
          try {
            const r = await recheckScoreAction({ accountId });
            toast(r.message, r.ok ? undefined : "error");
            if (r.ok) router.refresh();
          } catch (err) {
            toast(plainCaught(err), "error");
          }
        })
      }
    >
      {pending ? "Checking…" : W.recheck}
    </Button>
  );
}

/** Set by hand (approver / admin): a tier with a reason, or back to the computed tier. */
export function SetTierButton({ accountId, current, computed, isSet }: { accountId: string; current: number | null; computed: number | null; isSet: boolean }) {
  const options = [
    ...(isSet ? [{ value: "", label: W.computedOption(computed) }] : []),
    { value: "1", label: "Tier 1" },
    { value: "2", label: "Tier 2" },
    { value: "3", label: "Tier 3" },
  ];
  return (
    <Modal trigger={W.setByHand} triggerVariant="text" title={W.modalTitle} description={W.modalBody}>
      {(close) => (
        <ActionForm action={setTierByHandAction} onDone={close} className={s.stack}>
          {(pending) => (
            <>
              <input type="hidden" name="accountId" value={accountId} />
              <Field label={W.tierLabel}>
                <Select name="tier" defaultValue={isSet ? String(current ?? "") : ""} options={options} placeholder={isSet ? undefined : "Choose a tier"} required={!isSet} />
              </Field>
              <Field label={W.reasonLabel}>
                <TextArea name="reason" required minLength={3} maxLength={500} rows={3} />
              </Field>
              <div className={s.row}>
                <button type="submit" className={s.primary} disabled={pending}>
                  {W.save}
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
