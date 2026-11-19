"use client";

import { useState } from "react";
import { ActionForm, Button, ChoiceList, Field, Input, Modal, Select, Small, Stack, TextArea } from "@/shared/kit";
import { LEAD_WORDS, V7_LEAD_WORDS as W } from "@/shared/ui/words";
import { DISQUALIFY_REASONS } from "../rules/vocab";
import { disqualifyLeadFormAction, qualifyLeadFormAction, undoDisqualifyFormAction } from "../server/v7-actions";

/** One candidate the Qualify modal can use: its dock fact and its approachable contacts. */
export type QualifyChoice = {
  accountId: string;
  name: string;
  dock: { claimId: string; sentence: string };
  contacts: Array<{ championId: string; name: string; title: string | null; email: string | null }>;
};

/**
 * Qualify (approver/admin only; the page renders it only for them and the RPC refuses a member).
 * `triggerVariant`: "secondary" where the screen's one primary button is spent elsewhere (account record).
 */
export function QualifyButton({ choices, triggerVariant = "primary" }: { choices: QualifyChoice[]; triggerVariant?: "primary" | "secondary" }) {
  const options = choices.flatMap((c) =>
    c.contacts.map((p) => ({
      value: `${c.accountId}|${p.championId}|${c.dock.claimId}`,
      label: `${c.name}: ${p.name}`,
      description: [`${W.modal.dockFact}: ${c.dock.sentence}`, `${W.modal.contact}: ${p.name}${p.title ? `, ${p.title}` : ""}${p.email ? ` · ${p.email}` : ""}`].join(" · "),
    })),
  );
  const [q, setQ] = useState("");
  const words = q.trim().toLowerCase().split(/\s+/).filter(Boolean);
  // Every candidate is passed in (no cap); the search narrows the list on screen only.
  const shown = words.length ? options.filter((o) => words.every((w) => o.label.toLowerCase().includes(w))) : options;
  return (
    <Modal
      trigger={W.qualify}
      triggerVariant={triggerVariant}
      title={W.modal.title}
      description={W.modal.description}
      triggerDisabled={options.length === 0}
      triggerTitle={options.length === 0 ? W.modal.noCandidates : undefined}
    >
      {(close) => (
        <ActionForm action={qualifyLeadFormAction} onDone={close}>
          {(pending) => (
            <Stack gap={3}>
              {options.length > 5 ? (
                <Field label={W.modal.search} hint={<Small>{W.modal.shown(shown.length, options.length)}</Small>}>
                  <Input type="search" value={q} onChange={(e) => setQ(e.target.value)} placeholder={W.modal.searchPlaceholder} autoComplete="off" />
                </Field>
              ) : null}
              {shown.length ? <ChoiceList name="pick" choices={shown} defaultValue={options.length === 1 ? options[0]?.value : undefined} /> : <Small>{W.modal.noMatch}</Small>}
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

/**
 * Disqualify with a reason from the existing list (Other needs a note). Pass `leadId` for an MQL, or `accountId` for
 * an account that is not an MQL (S-local-69: the RPC records the disqualification on the account).
 */
export function DisqualifyButton({ accountName, ...target }: { accountName: string } & ({ leadId: string } | { accountId: string })) {
  const isAccount = "accountId" in target;
  return (
    <Modal
      trigger={W.disqualify}
      triggerVariant="text"
      title={`${W.modal.disqualifyTitle}: ${accountName}`}
      description={isAccount ? W.modal.disqualifyAccountDescription : undefined}
    >
      {(close) => (
        <ActionForm action={disqualifyLeadFormAction} onDone={close}>
          {(pending) => (
            <Stack gap={3}>
              {isAccount ? <input type="hidden" name="accountId" value={target.accountId} /> : <input type="hidden" name="leadId" value={target.leadId} />}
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

/** Undo a person's disqualification (S-local-69); the account goes back to its MQL criteria. */
export function UndoDisqualifyButton({ leadId, accountName }: { leadId: string; accountName: string }) {
  return (
    <Modal trigger={W.undo} triggerVariant="text" title={`${W.modal.undoTitle}: ${accountName}`} description={W.modal.undoDescription}>
      {(close) => (
        <ActionForm action={undoDisqualifyFormAction} onDone={close}>
          {(pending) => (
            <Stack gap={3}>
              <input type="hidden" name="leadId" value={leadId} />
              <Field label={W.modal.note}>
                <TextArea name="note" rows={2} maxLength={500} />
              </Field>
              <div style={{ display: "flex", gap: "var(--s2)", justifyContent: "flex-end", flexWrap: "wrap" }}>
                <Button onClick={close}>{W.modal.cancel}</Button>
                <Button type="submit" variant="primary" disabled={pending}>
                  {W.undo}
                </Button>
              </div>
            </Stack>
          )}
        </ActionForm>
      )}
    </Modal>
  );
}
