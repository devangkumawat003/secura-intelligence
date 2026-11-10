"use client";

import { useActionState, useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import { Alert, Box, Button, Card, CardBody, FileUpload, Heading, Radio, RadioGroup, Text, TextArea, TextInput } from "@razorpay/blade/components";
import { ACTION_ICONS } from "@/shared/ui/action-icons";
import { requestNavCountsRefresh } from "@/shared/ui/nav-refresh";
import { PUBLISHER_CHOICES, type PublisherChoice } from "@/shared/ui/words";
import { FILE_ACCEPT, MAX_FILE_BYTES } from "../../rules/file-text";
import { savePage } from "../../server/pages/actions";
import type { SavePageResult } from "../../server/pages/types";
import { ChoiceCards } from "./choice-cards";

type AddKind = "web" | "pasted_text" | "file" | "team_note";

const ADD_KINDS: readonly AddKind[] = ["web", "pasted_text", "file", "team_note"];

const KIND_HELP: Record<AddKind, string> = {
  web: "A web page or plain-text page. We keep a copy of its text so it never changes.",
  pasted_text: "Text from an event app, PDF, brochure or email. Saved with where it came from.",
  file: "A PDF or Word file, up to 15 MB. We keep the original and read its text. Scans and photos can't be read yet.",
  team_note: "What you or a colleague saw or heard. Saved with your name; it never proves a fact on its own, an approver can confirm it.",
};

/**
 * "Add a page" at the top of To do: a web address, pasted text, a file (PDF
 * or Word) or our team's note (S-local-11), and ONE question, "Who published this?" (→ tier + agency's
 * own page; a team note is always a weak source). After saving, the next step
 * is said in words: open it and highlight what matters.
 */
export function PasteUrlCard() {
  const router = useRouter();
  const [state, formAction, pending] = useActionState<SavePageResult | null, FormData>(savePage, null);
  const [publisher, setPublisher] = useState<PublisherChoice | null>(null);
  const [kind, setKind] = useState<AddKind>("web");
  const [formKey, setFormKey] = useState(0);
  const [dismissed, setDismissed] = useState<SavePageResult | null>(null);
  const [file, setFile] = useState<File | null>(null);

  useEffect(() => {
    if (state?.ok) requestNavCountsRefresh();
  }, [state]);

  const fieldErrors = state && !state.ok ? state.fieldErrors : undefined;
  const showResult = state && state !== dismissed;

  return (
    <Card padding="spacing.5" elevation="none" width="100%">
      <CardBody>
        <form
          key={formKey}
          action={(formData) => {
            // The file comes from the controlled upload box (picked or dropped), not a native input.
            formData.delete("file");
            if (kind === "file" && file) formData.set("file", file);
            formAction(formData);
          }}
        >
          <Box display="flex" flexDirection="column" gap="spacing.5">
            <Heading as="h2" size="small">
              Add a page
            </Heading>
            <RadioGroup
              label="What are you adding?"
              name="kind"
              value={kind}
              orientation="horizontal"
              helpText={KIND_HELP[kind]}
              onChange={({ value }) => setKind(ADD_KINDS.find((k) => k === value) ?? "web")}
            >
              <Radio value="web">A web page</Radio>
              <Radio value="pasted_text">Pasted text</Radio>
              <Radio value="file">A file</Radio>
              <Radio value="team_note">Our team&apos;s note</Radio>
            </RadioGroup>
            {kind === "web" ? (
              <TextInput
                label="Page address"
                name="url"
                type="url"
                placeholder="https://…"
                necessityIndicator="required"
                isRequired
                validationState={fieldErrors?.url ? "error" : "none"}
                errorText={fieldErrors?.url}
              />
            ) : kind === "file" ? (
              <>
                <FileUpload
                  label="File"
                  uploadType="single"
                  accept={FILE_ACCEPT}
                  maxSize={MAX_FILE_BYTES}
                  necessityIndicator="required"
                  isRequired
                  helpText="PDF or Word (.docx), up to 15 MB."
                  fileList={file ? [file] : []}
                  onChange={({ fileList }) => setFile(fileList[0] ?? null)}
                  onDrop={({ fileList }) => setFile(fileList[0] ?? null)}
                  onRemove={() => setFile(null)}
                  onDismiss={() => setFile(null)}
                />
                <TextInput
                  label="Where is this from?"
                  name="capturedFrom"
                  necessityIndicator="required"
                  placeholder="e.g. Event brochure, emailed by the organiser"
                  maxCharacters={300}
                  validationState={fieldErrors?.capturedFrom ? "error" : "none"}
                  errorText={fieldErrors?.capturedFrom}
                />
              </>
            ) : (
              <>
                <TextArea
                  label={kind === "team_note" ? "Your note" : "Text"}
                  name="text"
                  necessityIndicator="required"
                  numberOfLines={5}
                  placeholder={
                    kind === "team_note"
                      ? "e.g. Met Captain Ana Silva at Commercial UAV Expo 2026, booth 12. She runs the Lisbon drone unit and is testing docks."
                      : "Paste the agenda, speaker list or email text here"
                  }
                  validationState={fieldErrors?.text ? "error" : "none"}
                  errorText={fieldErrors?.text}
                />
                <TextInput
                  label={kind === "team_note" ? "Where or how (optional)" : "Where is this text from?"}
                  name="capturedFrom"
                  necessityIndicator={kind === "team_note" ? "optional" : "required"}
                  placeholder={kind === "team_note" ? "e.g. Commercial UAV Expo, booth 12" : "e.g. Event app agenda, printed brochure"}
                  maxCharacters={300}
                  validationState={fieldErrors?.capturedFrom ? "error" : "none"}
                  errorText={fieldErrors?.capturedFrom}
                />
              </>
            )}
            {kind !== "team_note" && (
              <ChoiceCards
                name="publisher"
                legend="Who published this?"
                value={publisher}
                options={PUBLISHER_CHOICES}
                onChange={setPublisher}
                errorText={fieldErrors?.publisher}
              />
            )}
            <Box display="flex" gap="spacing.4" alignItems="center" flexWrap="wrap">
              <Button icon={ACTION_ICONS.save} type="submit" variant="primary" isLoading={pending} isDisabled={kind === "file" && !file}>
                {kind === "web" ? "Save page" : kind === "team_note" ? "Save note" : kind === "file" ? "Save file" : "Save text"}
              </Button>
              {pending && kind === "file" && (
                <Text size="small" color="surface.text.gray.muted">
                  Uploading and reading the file…
                </Text>
              )}
              {pending && kind === "web" && (
                <Text size="small" color="surface.text.gray.muted">
                  Fetching the page (up to 15 seconds)…
                </Text>
              )}
            </Box>
            {showResult &&
              (state.ok ? (
                <Alert
                  color="positive"
                  emphasis="subtle"
                  isFullWidth
                  title={state.created ? "Saved" : "Already saved"}
                  description={
                    state.created
                      ? "Next: open it and highlight what matters."
                      : "You saved this page before. Next: open it and highlight what matters."
                  }
                  actions={{
                    primary: { text: "Open and read", onClick: () => router.push(`/pages/${state.itemId}`) },
                    secondary: {
                      text: "Add another page",
                      onClick: () => {
                        setDismissed(state);
                        setPublisher(null);
                        setFile(null);
                        setFormKey((k) => k + 1);
                      },
                    },
                  }}
                  onDismiss={() => setDismissed(state)}
                />
              ) : (
                <Alert
                  color="negative"
                  emphasis="subtle"
                  isFullWidth
                  title={kind === "file" ? "Could not save the file" : "Could not save the page"}
                  description={state.message}
                  onDismiss={() => setDismissed(state)}
                />
              ))}
          </Box>
        </form>
      </CardBody>
    </Card>
  );
}
