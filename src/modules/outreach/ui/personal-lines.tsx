"use client";

import { ActionForm, Button, Field, Modal, TextArea } from "@/shared/kit";
import { approvePersonalFieldsAction, rejectPersonalFieldsAction } from "../server/actions";

/**
 * V7-10: a person approves a campaign contact's Opening line and Why now
 * (AI drafts or their own words) before the contact can be Ready. Editing
 * the text makes it the person's own (origin manual). Reject clears both.
 */
export function PersonalLinesActions({ id, name, openingLine, whyNow, status }: { id: string; name: string; openingLine: string | null; whyNow: string | null; status: "proposed" | "approved" | null }) {
  return (
    <div style={{ display: "flex", flexWrap: "wrap", gap: "var(--s2)", alignItems: "center" }}>
      <Modal trigger={status === "approved" ? "Edit" : "Approve"} triggerVariant="text" title={`Opening line and Trigger event for ${name}`} description="Approved lines fill the playbook's variables for this contact. Nothing is sent from this app.">
        {(close) => (
          <ActionForm action={approvePersonalFieldsAction} onDone={close}>
            {(pending) => (
              <div style={{ display: "grid", gap: "var(--s3)" }}>
                <input type="hidden" name="id" value={id} />
                <Field label="Opening line">
                  <TextArea name="opening_line" defaultValue={openingLine ?? ""} maxLength={400} rows={3} />
                </Field>
                <Field label="Trigger event">
                  <TextArea name="why_now" defaultValue={whyNow ?? ""} maxLength={400} rows={3} />
                </Field>
                <div style={{ display: "flex", gap: "var(--s2)", justifyContent: "flex-end" }}>
                  <Button onClick={close}>Cancel</Button>
                  <Button type="submit" variant="primary" disabled={pending} aria-busy={pending}>
                    Approve
                  </Button>
                </div>
              </div>
            )}
          </ActionForm>
        )}
      </Modal>
      {status ? (
        <ActionForm action={rejectPersonalFieldsAction}>
          {(pending) => (
            <>
              <input type="hidden" name="id" value={id} />
              <Button type="submit" variant="text" disabled={pending} aria-label={`Reject the lines for ${name}`}>
                Reject
              </Button>
            </>
          )}
        </ActionForm>
      ) : null}
    </div>
  );
}
