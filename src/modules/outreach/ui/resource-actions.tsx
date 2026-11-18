"use client";

import { useTransition } from "react";
import { ActionForm, Button, Field, Input, Modal, Select, Stack, useToast } from "@/shared/kit";
import { CAMPAIGNS_GET, CAMPAIGNS_GET_WORD, RESOURCE_KIND_WORD, RESOURCE_KINDS } from "../rules/vocab";
import { resourceLinkAction, uploadResourceAction } from "../server/actions";

/** "Upload resource" (new) or "Upload new version" (existing). The file goes to the private bucket `resources`. */
export function ResourceUpload({ resource }: { resource: { id: string; name: string } | null }) {
  return (
    <Modal
      trigger={resource ? "Upload new version" : "Upload resource"}
      triggerVariant={resource ? "text" : "primary"}
      title={resource ? `Upload new version: ${resource.name}` : "Upload resource"}
      description={resource ? "Earlier versions stay in the history." : "One-pagers, reports and case studies that playbooks attach or link. Up to 15 MB."}
    >
      {(close) => (
        <ActionForm action={uploadResourceAction} onDone={close}>
          {(pending) => (
            <Stack gap={3}>
              {resource ? (
                <input type="hidden" name="resource" value={resource.id} />
              ) : (
                <>
                  <Field label="Name">
                    <Input name="name" required maxLength={200} />
                  </Field>
                  <Field label="Kind">
                    <Select name="kind" options={RESOURCE_KINDS.map((k) => ({ value: k, label: RESOURCE_KIND_WORD[k] }))} defaultValue="report" />
                  </Field>
                  <Field label="Campaigns get">
                    <Select name="campaigns_get" options={CAMPAIGNS_GET.map((k) => ({ value: k, label: CAMPAIGNS_GET_WORD[k] }))} defaultValue="latest" />
                  </Field>
                </>
              )}
              <Field label="File">
                <Input name="file" type="file" required />
              </Field>
              <div style={{ display: "flex", gap: "var(--s2)", justifyContent: "flex-end" }}>
                <Button onClick={close}>Cancel</Button>
                <Button type="submit" variant="primary" disabled={pending}>
                  {pending ? "Uploading…" : "Upload"}
                </Button>
              </div>
            </Stack>
          )}
        </ActionForm>
      )}
    </Modal>
  );
}

/** Opens a short-lived download link for one version. */
export function ResourceDownload({ versionId, label }: { versionId: string; label: string }) {
  const toast = useToast();
  const [pending, start] = useTransition();
  return (
    <Button
      variant="text"
      disabled={pending}
      onClick={() =>
        start(async () => {
          const r = await resourceLinkAction({ versionId });
          if (r.ok && r.url) window.open(r.url, "_blank", "noopener,noreferrer");
          else if (!r.ok) toast(r.error, "error");
        })
      }
    >
      {label}
    </Button>
  );
}
