"use client";

import { useActionState, useEffect, useState } from "react";
import Link from "next/link";
import { Banner, Field, Input, LinkButton, PageHeader, RecordLayout, Section, Select, Small, Stack, TextArea, kitStyles as s } from "@/shared/kit";
import { requestNavCountsRefresh } from "@/shared/ui/nav-refresh";
import { PUBLISHER_CHOICES } from "@/shared/ui/words";
import { V7_ADD_PAGE_WORDS as W } from "@/shared/ui/words-v7-admin";
import { FILE_ACCEPT } from "../../rules/file-text";
import { savePage } from "../../server/pages/actions";
import type { SavePageResult } from "../../server/pages/types";

type Kind = "web" | "pasted_text" | "file" | "team_note";
const KINDS: Kind[] = ["web", "pasted_text", "file", "team_note"];
const FORM_ID = "add-page-form";

/**
 * `/add-page` (board V7_AddPage): one article, document or note by hand, on the
 * same save action as before (savePage: web address, pasted text, file, team
 * note; S-local-11). "Who published this?" sets the source tier; a team note is
 * Primary (S-local-81). After saving, a link to the saved page.
 */
export function AddPageKit({ signedBy }: { signedBy: string }) {
  const [kind, setKind] = useState<Kind>("web");
  const [state, action, pending] = useActionState<SavePageResult | null, FormData>(savePage, null);
  // A new key after each successful save empties the form.
  const formKey = state?.ok ? state.itemId : "";
  useEffect(() => {
    if (state?.ok) requestNavCountsRefresh();
  }, [state]);
  const err = state && !state.ok ? state.fieldErrors : undefined;

  return (
    <Stack gap={5}>
      <PageHeader
        title={W.title}
        description={W.intro}
        actions={
          <>
            <button type="submit" form={FORM_ID} className={s.primary} disabled={pending} aria-busy={pending}>
              {W.save}
            </button>
            <LinkButton href="/review" variant="text">
              {W.cancel}
            </LinkButton>
          </>
        }
      />
      {state ? (
        state.ok ? (
          <Banner title={state.message}>
            <Link href={`/pages/${state.itemId}`}>{W.openSaved}</Link>
          </Banner>
        ) : (
          <p className={s.errorText} role="alert">
            {state.message}
          </p>
        )
      ) : null}
      <RecordLayout
        main={
          <Stack gap={5}>
            <div role="tablist" aria-label={W.title} className={s.quickViews}>
              {KINDS.map((k) => (
                <button key={k} type="button" role="tab" aria-selected={kind === k} aria-current={kind === k ? "true" : undefined} className={s.qv} onClick={() => setKind(k)}>
                  {W.tabs[k]}
                </button>
              ))}
            </div>
            <form id={FORM_ID} key={`${kind}-${formKey}`} action={action} role="tabpanel" aria-label={W.tabs[kind]}>
              <input type="hidden" name="kind" value={kind} />
              <Stack gap={4}>
                {kind === "web" ? (
                  <Field label={W.webLabel} error={err?.url}>
                    <Input name="url" type="url" placeholder="https://" required autoComplete="off" />
                  </Field>
                ) : null}
                {kind === "pasted_text" ? (
                  <>
                    <Field label={W.textLabel} error={err?.text}>
                      <TextArea name="text" rows={8} placeholder={W.textPlaceholder} required />
                    </Field>
                    <Field label={W.fromLabel} error={err?.capturedFrom}>
                      <Input name="capturedFrom" placeholder={W.fromTextPlaceholder} required />
                    </Field>
                  </>
                ) : null}
                {kind === "file" ? (
                  <>
                    <Field label={W.fileLabel}>
                      <Input name="file" type="file" accept={FILE_ACCEPT} required />
                    </Field>
                    <Field label={W.fromLabel} error={err?.capturedFrom}>
                      <Input name="capturedFrom" placeholder={W.fromFilePlaceholder} required />
                    </Field>
                  </>
                ) : null}
                {kind === "team_note" ? (
                  <>
                    <Field label={W.noteLabel} error={err?.text}>
                      <TextArea name="text" rows={6} placeholder={W.notePlaceholder} required />
                    </Field>
                    <Small>{W.signed(signedBy)}</Small>
                  </>
                ) : (
                  <Field label={W.publisher} error={err?.publisher} hint={PUBLISHER_CHOICES.map((c) => `${c.label}: ${c.hint}`).join(" ")}>
                    <Select name="publisher" required placeholder="" options={PUBLISHER_CHOICES.map((c) => ({ value: c.value, label: c.label }))} />
                  </Field>
                )}
              </Stack>
            </form>
            <Section title={W.nextTitle}>
              <ol style={{ margin: 0, paddingLeft: "1.25em", display: "flex", flexDirection: "column", gap: "var(--s2)" }}>
                {W.next.map((line) => (
                  <li key={line}>{line}</li>
                ))}
              </ol>
            </Section>
          </Stack>
        }
        rail={
          <Stack gap={5}>
            <Section title={W.otherTitle}>
              <ul className={s.plainList}>
                {W.other.map((o) => (
                  <li key={o.label}>
                    <b>{o.label}</b>: {o.text}
                  </li>
                ))}
              </ul>
            </Section>
            <Section title={W.regularTitle}>
              <Stack gap={2}>
                <Small>{W.regularBody}</Small>
                <div>
                  <LinkButton href="/settings/sources/new" variant="text">
                    {W.addSource}
                  </LinkButton>
                </div>
              </Stack>
            </Section>
          </Stack>
        }
      />
    </Stack>
  );
}
