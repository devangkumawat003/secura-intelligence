"use client";

import { ActionForm, Button, Checkbox, Field, Input, TextArea, kitStyles as k } from "@/shared/kit";
import { saveSkillAction, setSkillStatusAction } from "../server/skill-actions";

/** Edit or add a skill: saving makes a new version (Settings › AI › Skills, owner decision 22). */
export function SkillEditForm({ name, description, body }: { name?: string; description?: string; body?: string }) {
  return (
    <ActionForm action={saveSkillAction}>
      {(pending) => (
        <div className={k.stack} style={{ gap: "var(--s3)" }}>
          <Field label="Name" hint="Lower-case words joined by hyphens, e.g. find-dock-evidence">
            <Input name="name" defaultValue={name} readOnly={!!name} required maxLength={64} />
          </Field>
          <Field label="Description" hint="What the skill does and when the Researcher should use it">
            <Input name="description" defaultValue={description} required maxLength={1024} />
          </Field>
          <Field label="Instructions">
            <TextArea name="body" defaultValue={body} required rows={14} />
          </Field>
          <Checkbox name="live" label="Make this version live" defaultChecked />
          <div>
            <Button type="submit" variant="primary" disabled={pending}>
              {pending ? "Saving…" : "Save version"}
            </Button>
          </div>
        </div>
      )}
    </ActionForm>
  );
}

/** One status button (Make live / Keep as draft / Retire). */
export function SkillStatusButton({ id, status, label }: { id: string; status: "draft" | "live" | "retired"; label: string }) {
  return (
    <ActionForm action={setSkillStatusAction}>
      {(pending) => (
        <>
          <input type="hidden" name="id" value={id} />
          <input type="hidden" name="status" value={status} />
          <Button type="submit" variant="text" disabled={pending}>
            {label}
          </Button>
        </>
      )}
    </ActionForm>
  );
}
