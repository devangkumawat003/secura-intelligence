"use client";

import { useRouter } from "next/navigation";
import { useState, useTransition } from "react";
import { Banner, Button, Field, Input, Select, Small, Stack, useToast } from "@/shared/kit";
import { DEFAULT_EXPIRATION, EXPIRATIONS, EXPIRATION_LABELS } from "../rules/key";
import { createApiKeyAction } from "../server/actions";
import { ConnectPanel } from "./connect-panel";
import { CopyButton } from "./copy-button";
import styles from "./api-keys.module.css";

const day = (iso: string) => new Date(iso).toLocaleDateString("en-GB", { day: "numeric", month: "short", year: "numeric" });

/** Create API key (Name + Expiration). The new key is shown once, with the Connect tabs filled in with it. */
export function CreateKeyForm({ serverUrl }: { serverUrl: string }) {
  const toast = useToast();
  const router = useRouter();
  const [pending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [created, setCreated] = useState<{ key: string; name: string; expiresAt: string | null } | null>(null);

  return (
    <Stack gap={4}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          const form = e.currentTarget;
          const fd = new FormData(form);
          start(async () => {
            const res = await createApiKeyAction({ name: String(fd.get("name") ?? ""), expiration: String(fd.get("expiration") ?? DEFAULT_EXPIRATION) });
            if (!res.ok) {
              setError(res.error);
              return;
            }
            setError(null);
            setCreated({ key: res.key, name: res.name, expiresAt: res.expiresAt });
            form.reset();
            toast(`${res.name} created.`);
            router.refresh();
          });
        }}
      >
        <fieldset disabled={pending} className={styles.fieldset}>
          <div className={styles.formRow}>
            <Field label="Name">
              <Input
                name="name"
                required
                maxLength={80}
                placeholder="e.g. My Claude Code"
                aria-invalid={error ? true : undefined}
                aria-describedby={error ? "api-key-error" : undefined}
              />
            </Field>
            <Field label="Expiration">
              <Select name="expiration" defaultValue={DEFAULT_EXPIRATION} options={EXPIRATIONS.map((e) => ({ value: e, label: EXPIRATION_LABELS[e] }))} />
            </Field>
            <Button type="submit" variant="primary" aria-busy={pending || undefined}>
              {pending ? "Creating…" : "Create API key"}
            </Button>
          </div>
          {error ? (
            <p id="api-key-error" className={styles.error} role="alert">
              {error}
            </p>
          ) : null}
        </fieldset>
      </form>

      {created ? (
        <Banner title="Copy your new key now. You won't be able to see it again.">
          <Stack gap={3}>
            <div className={styles.codeRow}>
              <code className={styles.codeInline}>{created.key}</code>
              <CopyButton text={created.key} label="Copy the API key" />
            </div>
            <Small>
              {created.name} · {created.expiresAt ? `expires ${day(created.expiresAt)}` : "no expiration"}. The setup below already has this key in it.
            </Small>
            <ConnectPanel serverUrl={serverUrl} apiKey={created.key} />
            <div>
              <Button variant="text" onClick={() => setCreated(null)}>
                Done
              </Button>
            </div>
          </Stack>
        </Banner>
      ) : null}
    </Stack>
  );
}
