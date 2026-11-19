"use client";

import { useActionState, useEffect, useId, useState } from "react";
import { Banner, Button, LinkButton } from "@/shared/kit";
import k from "@/shared/kit/kit.module.css";
import { Card } from "@/shared/ui/card";
import { requestNavCountsRefresh } from "@/shared/ui/nav-refresh";
import { PUBLISHER_CHOICES, type PublisherChoice } from "@/shared/ui/words";
import { FILE_ACCEPT, MAX_FILE_BYTES } from "../../rules/file-text";
import { savePage } from "../../server/pages/actions";
import type { SavePageResult } from "../../server/pages/types";
import e from "../evidence.module.css";
import { ChoiceCards } from "./choice-cards";

type AddKind = "web" | "pasted_text" | "file" | "team_note";

const ADD_KINDS: readonly { value: AddKind; label: string }[] = [
  { value: "web", label: "A web page" },
  { value: "pasted_text", label: "Pasted text" },
  { value: "file", label: "A file" },
  { value: "team_note", label: "Our team's note" },
];

const KIND_HELP: Record<AddKind, string> = {
  web: "A web page or plain-text page. We keep a copy of its text so it never changes.",
  pasted_text: "Text from an event app, PDF, brochure or email. Saved with where it came from.",
  file: "A PDF or Word file, up to 15 MB. We keep the original and read its text. Scans and photos can't be read yet.",
  team_note: "What you or a colleague saw or heard. Saved with your name; it counts like the agency's own page, so one note is enough to verify a fact.",
};

function FieldError({ text }: { text?: string }) {
  return text ? <span className={k.errorText}>{text}</span> : null;
}

/**
 * "Add a page" at the top of To do: a web address, pasted text, a file (PDF
 * or Word) or our team's note (S-local-11), and ONE question, "Who published this?" (→ tier + agency's
 * own page; a team note is Primary, S-local-81). After saving, the next step
 * is said in words: open it and highlight what matters.
 */
export function PasteUrlCard() {
  const [state, formAction, pending] = useActionState<SavePageResult | null, FormData>(savePage, null);
  const [publisher, setPublisher] = useState<PublisherChoice | null>(null);
  const [kind, setKind] = useState<AddKind>("web");
  const [formKey, setFormKey] = useState(0);
  const [dismissed, setDismissed] = useState<SavePageResult | null>(null);
  const [file, setFile] = useState<File | null>(null);
  const [fileError, setFileError] = useState<string | null>(null);
  const kindHelpId = useId();

  useEffect(() => {
    if (state?.ok) requestNavCountsRefresh();
  }, [state]);

  const fieldErrors = state && !state.ok ? state.fieldErrors : undefined;
  const showResult = state && state !== dismissed;

  return (
    <Card>
      <form
        key={formKey}
        action={(formData) => {
          // The file comes from the controlled file picker, not the form field itself.
          formData.delete("file");
          if (kind === "file" && file) formData.set("file", file);
          formAction(formData);
        }}
      >
        <div className={k.stack} style={{ gap: "var(--s5)" }}>
          <h2 className={k.section}>Add a page</h2>
          <fieldset className={e.fieldset} aria-describedby={kindHelpId}>
            <legend className={k.small} style={{ marginBottom: "var(--s2)" }}>
              What are you adding?
            </legend>
            <div className={e.actions}>
              {ADD_KINDS.map((o) => (
                <label key={o.value} className={k.row} style={{ minHeight: "var(--control)", gap: "var(--s2)" }}>
                  <input type="radio" name="kind" value={o.value} checked={kind === o.value} onChange={() => setKind(o.value)} style={{ accentColor: "var(--ink)" }} />
                  <span>{o.label}</span>
                </label>
              ))}
            </div>
            <span id={kindHelpId} className={k.small}>
              {KIND_HELP[kind]}
            </span>
          </fieldset>
          {kind === "web" ? (
            <label className={k.field}>
              <span className={k.small}>Page address (required)</span>
              <input className={k.control} name="url" type="url" placeholder="https://…" required aria-invalid={Boolean(fieldErrors?.url)} />
              <FieldError text={fieldErrors?.url} />
            </label>
          ) : kind === "file" ? (
            <>
              <label className={k.field}>
                <span className={k.small}>File (required)</span>
                <input
                  className={k.control}
                  style={{ paddingTop: 10 }}
                  type="file"
                  accept={FILE_ACCEPT}
                  required
                  onChange={(ev) => {
                    const f = ev.target.files?.[0] ?? null;
                    if (f && f.size > MAX_FILE_BYTES) {
                      setFileError("This file is larger than 15 MB.");
                      setFile(null);
                      ev.target.value = "";
                      return;
                    }
                    setFileError(null);
                    setFile(f);
                  }}
                />
                <span className={k.small}>PDF or Word (.docx), up to 15 MB.</span>
                <FieldError text={fileError ?? undefined} />
              </label>
              <label className={k.field}>
                <span className={k.small}>Where is this from? (required)</span>
                <input
                  className={k.control}
                  name="capturedFrom"
                  placeholder="e.g. Event brochure, emailed by the organiser"
                  maxLength={300}
                  aria-invalid={Boolean(fieldErrors?.capturedFrom)}
                />
                <FieldError text={fieldErrors?.capturedFrom} />
              </label>
            </>
          ) : (
            <>
              <label className={k.field}>
                <span className={k.small}>{kind === "team_note" ? "Your note (required)" : "Text (required)"}</span>
                <textarea
                  className={k.control}
                  name="text"
                  rows={5}
                  placeholder={
                    kind === "team_note"
                      ? "e.g. Met Captain Ana Silva at Commercial UAV Expo 2026, booth 12. She runs the Lisbon drone unit and is testing docks."
                      : "Paste the agenda, speaker list or email text here"
                  }
                  aria-invalid={Boolean(fieldErrors?.text)}
                />
                <FieldError text={fieldErrors?.text} />
              </label>
              <label className={k.field}>
                <span className={k.small}>{kind === "team_note" ? "Where or how (optional)" : "Where is this text from? (required)"}</span>
                <input
                  className={k.control}
                  name="capturedFrom"
                  placeholder={kind === "team_note" ? "e.g. Commercial UAV Expo, booth 12" : "e.g. Event app agenda, printed brochure"}
                  maxLength={300}
                  aria-invalid={Boolean(fieldErrors?.capturedFrom)}
                />
                <FieldError text={fieldErrors?.capturedFrom} />
              </label>
            </>
          )}
          {kind !== "team_note" ? (
            <ChoiceCards name="publisher" legend="Who published this?" value={publisher} options={PUBLISHER_CHOICES} onChange={setPublisher} errorText={fieldErrors?.publisher} />
          ) : null}
          <div className={e.actions} style={{ gap: "var(--s4)" }}>
            <Button type="submit" variant="primary" aria-busy={pending} disabled={pending || (kind === "file" && !file)}>
              {kind === "web" ? "Save page" : kind === "team_note" ? "Save note" : kind === "file" ? "Save file" : "Save text"}
            </Button>
            {pending && kind === "file" ? <span className={k.muted}>Uploading and reading the file…</span> : null}
            {pending && kind === "web" ? <span className={k.muted}>Fetching the page (up to 15 seconds)…</span> : null}
          </div>
          {showResult ? (
            state.ok ? (
              <Banner title={state.created ? "Saved" : "Already saved"}>
                <div className={k.stack} style={{ gap: "var(--s3)" }}>
                  <span>{state.created ? "Next: open it and highlight what matters." : "You saved this page before. Next: open it and highlight what matters."}</span>
                  <div className={e.actions}>
                    <LinkButton href={`/pages/${state.itemId}`}>Open and read</LinkButton>
                    <Button
                      variant="text"
                      onClick={() => {
                        setDismissed(state);
                        setPublisher(null);
                        setFile(null);
                        setFormKey((n) => n + 1);
                      }}
                    >
                      Add another page
                    </Button>
                    <Button variant="text" onClick={() => setDismissed(state)}>
                      Dismiss
                    </Button>
                  </div>
                </div>
              </Banner>
            ) : (
              <div role="alert">
                <Banner title={kind === "file" ? "Could not save the file" : "Could not save the page"}>
                  <div className={k.stack} style={{ gap: "var(--s2)" }}>
                    <span>{state.message}</span>
                    <div>
                      <Button variant="text" onClick={() => setDismissed(state)}>
                        Dismiss
                      </Button>
                    </div>
                  </div>
                </Banner>
              </div>
            )
          ) : null}
        </div>
      </form>
    </Card>
  );
}
