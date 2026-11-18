"use client";

import { ActionForm, Button, ChoiceList, Field, Modal, Select, Small, Stack, TextArea } from "@/shared/kit";
import { LEAD_WORDS, V7_LEAD_WORDS as W } from "@/shared/ui/words";
import { DISQUALIFY_REASONS } from "../rules/vocab";
import { disqualifyLeadFormAction, qualifyLeadFormAction } from "../server/v7-actions";

/** One candidate the Qualify modal can use: its dock fact and its approachable contacts. */
export type QualifyChoice = {
  accountId: string;
  name: string;
  dock: { claimId: string; sentence: string };
  contacts: Array<{ championId: string; name: string; title: string | null; email: string | null }>;
};

/** Qualify (approver/admin only; the page renders it only for them and the RPC refuses a member). */
export function QualifyButton({ choices }: { choices: QualifyChoice[] }) {
  const options = choices.flatMap((c) =>
    c.contacts.map((p) => ({
      value: `${c.accountId}|${p.championId}|${c.dock.claimId}`,
      label: `${c.name}: ${p.name}`,
      description: [`${W.modal.dockFact}: ${c.dock.sentence}`, `${W.modal.contact}: ${p.name}${p.title ? `, ${p.title}` : ""}${p.email ? ` · ${p.email}` : ""}`].join(" · "),
    })),
  );
  return (
    <Modal
      trigger={W.qualify}
      triggerVariant="primary"
      title={W.modal.title}
      description={W.modal.description}
      triggerDisabled={options.length === 0}
      triggerTitle={options.length === 0 ? W.modal.noCandidates : undefined}
    >
      {(close) => (
        <ActionForm action={qualifyLeadFormAction} onDone={close}>
          {(pending) => (
            <Stack gap={3}>
              <ChoiceList name="pick" choices={options} defaultValue={options.length === 1 ? options[0]?.value : undefined} />
              <Field label={W.modal.note}>
                <TextArea name="note" rows={2} maxLength={500} />
              </Field>
              <div style={{ display: "flex", gap: "var(--s2)", justifyContent: "flex-end", flexWrap: "wrap" }}>
                <Button onClick={close}>{W.modal.cancel}</Button>
                <Button type="submit" variant="primary" disabled={pending}>
                  {W.modal.submit}
                </Button>
              </div>
            </Stack>
          )}
        </ActionForm>
      )}
    </Modal>
  );
}

/** Disqualify an MQL with a reason from the existing list (Other needs a note). */
export function DisqualifyButton({ leadId, accountName }: { leadId: string; accountName: string }) {
  return (
    <Modal trigger={W.disqualify} triggerVariant="text" title={`${W.modal.disqualifyTitle}: ${accountName}`}>
      {(close) => (
        <ActionForm action={disqualifyLeadFormAction} onDone={close}>
          {(pending) => (
            <Stack gap={3}>
              <input type="hidden" name="leadId" value={leadId} />
              <Field label={W.modal.reason}>
                <Select name="reason" required defaultValue="" options={[{ value: "", label: "—" }, ...DISQUALIFY_REASONS.map((r) => ({ value: r, label: LEAD_WORDS.disqualify[r] }))]} />
              </Field>
              <Field label={W.modal.reasonNote} hint={<Small>{W.modal.reasonNoteHint}</Small>}>
                <TextArea name="note" rows={2} maxLength={500} />
              </Field>
              <div style={{ display: "flex", gap: "var(--s2)", justifyContent: "flex-end", flexWrap: "wrap" }}>
                <Button onClick={close}>{W.modal.cancel}</Button>
                <Button type="submit" variant="primary" disabled={pending}>
                  {W.disqualify}
                </Button>
              </div>
            </Stack>
          )}
        </ActionForm>
      )}
    </Modal>
  );
}
