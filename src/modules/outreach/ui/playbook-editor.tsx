"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useRef, useState, useTransition, type ReactNode } from "react";
import {
  Banner,
  Button,
  Field,
  formatDay,
  H3,
  Input,
  Modal,
  PageHeader,
  Popover,
  RecordLayout,
  Section,
  Select,
  Small,
  Stack,
  TextArea,
  useToast,
} from "@/shared/kit";
import { emailDays, fill, summarize, VARIABLES, variableLabel, type PlaybookStep } from "../rules/playbook";
import { CAMPAIGNS_GET_WORD, fileKind, PLAYBOOK_STATUS_WORD, PLAYBOOK_STATUSES, type CampaignsGet, type PlaybookStatus } from "../rules/vocab";
import { savePlaybookVersionAction } from "../server/actions";
import type { PlaybookVersionRow, PreviewContact } from "../server/types";
import { ChipEditor, type ChipEditorHandle } from "./chip-editor";
import s from "./outreach.module.css";

export type EditorResource = { id: string; name: string; campaignsGet: CampaignsGet; fileName: string | null };
export type EditorInitial = {
  playbookId: string | null;
  name: string;
  fits: string;
  fitsViewId: string | null;
  status: PlaybookStatus;
  steps: PlaybookStep[];
  talkingPoints: string;
  latestVersion: number | null;
  shownVersion: number | null;
  versions: PlaybookVersionRow[];
};

const NEW_EMAIL: PlaybookStep = { kind: "email", subject: "", body: "", attachments: [] };

function Filled({ text, values }: { text: string; values: Record<string, string | null> }) {
  return (
    <>
      {fill(text, values).map((seg, i) =>
        seg.kind === "text" ? (
          <span key={i}>{seg.text}</span>
        ) : (
          <span key={i} className={s.chip} title="Not written yet for this contact">
            {variableLabel(seg.key)}
          </span>
        ),
      )}
    </>
  );
}

export function PlaybookEditor({
  initial,
  resources,
  views,
  contacts,
  tabs,
}: {
  tabs?: ReactNode;
  initial: EditorInitial;
  resources: EditorResource[];
  views: Array<{ id: string; name: string }>;
  contacts: PreviewContact[];
}) {
  const router = useRouter();
  const toast = useToast();
  const [pending, start] = useTransition();
  const [name, setName] = useState(initial.name);
  const [fitsViewId, setFitsViewId] = useState(initial.fitsViewId ?? "");
  const [status, setStatus] = useState<PlaybookStatus>(initial.status);
  const [steps, setSteps] = useState<PlaybookStep[]>(initial.steps.length ? initial.steps : [NEW_EMAIL]);
  const [talking, setTalking] = useState(initial.talkingPoints);
  const [sel, setSel] = useState(() => Math.max(0, (initial.steps.length ? initial.steps : [NEW_EMAIL]).findIndex((x) => x.kind === "email")));
  const [focus, setFocus] = useState<"subject" | "body">("body");
  const [previewId, setPreviewId] = useState(contacts[0]?.personId ?? "");
  const [addRes, setAddRes] = useState("");
  const subjectRef = useRef<ChipEditorHandle>(null);
  const bodyRef = useRef<ChipEditorHandle>(null);

  const current = steps[sel];
  const days = emailDays(steps);
  const sum = summarize(steps);
  const preview = contacts.find((c) => c.personId === previewId) ?? null;
  const resById = new Map(resources.map((r) => [r.id, r]));
  const viewing = initial.shownVersion !== null && initial.latestVersion !== null && initial.shownVersion !== initial.latestVersion;

  const update = (i: number, next: PlaybookStep) => setSteps((prev) => prev.map((x, j) => (j === i ? next : x)));
  const addStep = () => {
    const next: PlaybookStep[] = steps.some((x) => x.kind === "email") ? [...steps, { kind: "wait", days: 3 }, NEW_EMAIL] : [...steps, NEW_EMAIL];
    setSteps(next);
    setSel(next.length - 1);
  };
  const removeStep = (i: number) => {
    const next = steps.filter((_, j) => j !== i);
    setSteps(next);
    setSel(Math.max(0, Math.min(i, next.length - 1)));
  };

  const save = () =>
    start(async () => {
      const r = await savePlaybookVersionAction({
        playbookId: initial.playbookId,
        name,
        fits: initial.fits,
        fitsViewId: fitsViewId || null,
        status,
        steps,
        talkingPoints: talking,
      });
      if (!r.ok) {
        toast(r.error, "error");
        return;
      }
      toast(r.message ?? "Saved.");
      if (!initial.playbookId && r.playbookId) router.push(`/outreach/playbooks/${r.playbookId}`);
      else if (initial.playbookId) {
        router.replace(`/outreach/playbooks/${initial.playbookId}`);
        router.refresh();
      }
    });

  const versionLine = initial.latestVersion
    ? `Playbook, v${viewing ? initial.shownVersion : initial.latestVersion}, ${PLAYBOOK_STATUS_WORD[initial.status]} written by marketing, every save is a new version`
    : "New playbook, written by marketing, every save is a new version";

  const main = (
    <Stack gap={4}>
      {viewing ? <Banner>Showing v{initial.shownVersion}. Save version to make it the latest (v{(initial.latestVersion ?? 0) + 1}).</Banner> : null}
      <div style={{ display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(200px, 1fr))", gap: "var(--s3)" }}>
        <Field label="Playbook">
          <Input value={name} onChange={(e) => setName(e.target.value)} required maxLength={200} />
        </Field>
        <Field label="Audience">
          <Select value={fitsViewId} onChange={(e) => setFitsViewId(e.target.value)} placeholder="No saved view" options={views.map((v) => ({ value: v.id, label: v.name }))} />
        </Field>
        <Field label="Status">
          <Select value={status} onChange={(e) => setStatus(e.target.value as PlaybookStatus)} options={PLAYBOOK_STATUSES.map((k) => ({ value: k, label: k === "draft" ? "Draft" : "Ready" }))} />
        </Field>
      </div>
      <div className={s.editorGrid}>
        <section aria-label="Sequence">
          <Stack gap={2}>
            <div>
              <H3>Sequence</H3>
              <Small>
                {sum.emails} {sum.emails === 1 ? "email" : "emails"} · {sum.days} {sum.days === 1 ? "day" : "days"}
              </Small>
            </div>
            <ol className={s.stepList}>
              {steps.map((st, i) => {
                if (st.kind === "wait")
                  return (
                    <li key={i}>
                      <button type="button" className={s.waitItem} aria-current={i === sel ? "true" : undefined} onClick={() => setSel(i)} style={{ background: "none", border: 0, cursor: "pointer", font: "inherit", width: "100%", textAlign: "left" }}>
                        Wait {st.days} {st.days === 1 ? "day" : "days"}
                      </button>
                    </li>
                  );
                const n = days.findIndex((d) => d.index === i);
                return (
                  <li key={i}>
                    <button type="button" className={s.stepItem} aria-current={i === sel ? "true" : undefined} onClick={() => setSel(i)}>
                      <Small>
                        Step {n + 1} · Email · Day {days[n]?.day ?? 1}
                      </Small>
                      <span style={{ overflowWrap: "anywhere" }}>{st.subject ? <Filled text={st.subject} values={{}} /> : <Small>No subject yet</Small>}</span>
                    </button>
                  </li>
                );
              })}
            </ol>
            <div>
              <Button variant="text" onClick={addStep}>
                + Add step
              </Button>
            </div>
          </Stack>
        </section>
        <section aria-label="Step">
          {current?.kind === "wait" ? (
            <Stack gap={3}>
              <Field label="Wait (days)">
                <Input type="number" min={1} max={60} value={current.days} onChange={(e) => update(sel, { kind: "wait", days: Math.max(1, Math.min(60, Number(e.target.value) || 1)) })} />
              </Field>
              <div>
                <Button variant="text" onClick={() => removeStep(sel)}>
                  Remove
                </Button>
              </div>
            </Stack>
          ) : current?.kind === "email" ? (
            <Stack gap={3}>
              <div className={s.toolbar} style={{ justifyContent: "space-between" }}>
                <Popover label="Insert variable" button="Insert variable ▾" align="left">
                  <div style={{ display: "flex", flexWrap: "wrap", gap: "var(--s2)" }}>
                    {VARIABLES.map((v) => (
                      <button key={v.key} type="button" className={s.chipBtn} onClick={() => (focus === "subject" ? subjectRef.current : bodyRef.current)?.insertVariable(v.key)}>
                        {v.label}
                      </button>
                    ))}
                  </div>
                </Popover>
                <Small>Variables are filled per contact</Small>
              </div>
              <div onFocus={() => setFocus("subject")}>
                <Small>Subject</Small>
                <ChipEditor key={`s-${sel}-${initial.shownVersion}`} ref={subjectRef} label="Subject" multiline={false} value={current.subject} onChange={(v) => update(sel, { ...current, subject: v })} />
              </div>
              <div onFocus={() => setFocus("body")}>
                <Small>Body</Small>
                <ChipEditor key={`b-${sel}-${initial.shownVersion}`} ref={bodyRef} label="Body" value={current.body} onChange={(v) => update(sel, { ...current, body: v })} />
              </div>
              <Stack gap={2}>
                <Small>Attachments</Small>
                {current.attachments.map((id) => {
                  const r = resById.get(id);
                  const ext = fileKind(r?.fileName);
                  return (
                    <div key={id} className={s.attachment}>
                      <span style={{ display: "grid", minWidth: 0 }}>
                        <b>{r?.name ?? "Resource removed"}</b>
                        <Small>{r ? (r.campaignsGet === "latest" ? `${ext ? `${ext} · ` : ""}latest version · sent as a link` : CAMPAIGNS_GET_WORD[r.campaignsGet]) : ""}</Small>
                      </span>
                      <span style={{ marginLeft: "auto" }}>
                        <Button variant="text" onClick={() => update(sel, { ...current, attachments: current.attachments.filter((a) => a !== id) })}>
                          Remove
                        </Button>
                      </span>
                    </div>
                  );
                })}
                {resources.length === 0 ? (
                  <Small>
                    No resources yet. <Link href="/outreach/resources">Upload one on Resources.</Link>
                  </Small>
                ) : (
                  <div className={s.toolbar}>
                    <Select aria-label="Resource" value={addRes} onChange={(e) => setAddRes(e.target.value)} placeholder="Choose a resource" options={resources.filter((r) => !current.attachments.includes(r.id)).map((r) => ({ value: r.id, label: r.name }))} />
                    <Button
                      disabled={!addRes}
                      onClick={() => {
                        update(sel, { ...current, attachments: [...current.attachments, addRes] });
                        setAddRes("");
                      }}
                    >
                      + Add attachment
                    </Button>
                  </div>
                )}
              </Stack>
              <div>
                <Button variant="text" onClick={() => removeStep(sel)} disabled={steps.filter((x) => x.kind === "email").length <= 1 && steps.length <= 1}>
                  Remove
                </Button>
              </div>
            </Stack>
          ) : (
            <Small>No steps yet. Use + Add step.</Small>
          )}
          <details style={{ marginTop: "var(--s4)" }}>
            <summary>Talking points for calls</summary>
            <TextArea aria-label="Talking points for calls" rows={5} value={talking} onChange={(e) => setTalking(e.target.value)} maxLength={20000} />
          </details>
        </section>
      </div>
    </Stack>
  );

  const rail = (
    <Section>
      <Stack gap={3}>
        <H3>Preview</H3>
        {contacts.length === 0 ? (
          <Small>Nobody named yet. The preview fills in once a contact is named on an account.</Small>
        ) : (
          <>
            <Field label="Preview for">
              <Select value={previewId} onChange={(e) => setPreviewId(e.target.value)} options={contacts.map((c) => ({ value: c.personId, label: `${c.name}, ${c.accountName}` }))} />
            </Field>
            {current?.kind === "email" && preview ? (
              <Stack gap={2}>
                <b>
                  <Filled text={current.subject} values={preview.values} />
                </b>
                <div className={s.preview}>
                  <Filled text={current.body} values={preview.values} />
                </div>
              </Stack>
            ) : (
              <Small>Pick an email step to preview it.</Small>
            )}
          </>
        )}
      </Stack>
    </Section>
  );

  return (
    <>
      <PageHeader
        title={name || "New playbook"}
        description={versionLine}
        actions={
          <>
            {initial.playbookId ? (
              <Modal trigger="Version history" title="Version history">
                {(close) => (
                  <Stack gap={2}>
                    {initial.versions.length === 0 ? (
                      <Small>No versions yet.</Small>
                    ) : (
                      <ul style={{ margin: 0, padding: 0, listStyle: "none", display: "grid", gap: "var(--s2)" }}>
                        {initial.versions.map((v) => (
                          <li key={v.version}>
                            <Link href={`/outreach/playbooks/${initial.playbookId}?version=${v.version}`} onClick={close}>
                              v{v.version}
                            </Link>{" "}
                            <Small>
                              {formatDay(v.savedAt)}
                              {v.savedBy ? ` · ${v.savedBy}` : ""}
                              {v.version === initial.latestVersion ? " · latest" : ""}
                            </Small>
                          </li>
                        ))}
                      </ul>
                    )}
                    <div>
                      <Button onClick={close}>Close</Button>
                    </div>
                  </Stack>
                )}
              </Modal>
            ) : null}
            <Button variant="primary" onClick={save} disabled={pending || !name.trim()}>
              {pending ? "Saving…" : "Save version"}
            </Button>
          </>
        }
      />
      {tabs}
      <RecordLayout main={main} rail={rail} />
    </>
  );
}
