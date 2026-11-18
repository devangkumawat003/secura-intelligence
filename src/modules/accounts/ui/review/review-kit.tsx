"use client";

// Shared client leaves of the account review screen (`/accounts/[id]/review`): the words with their values in bold,
// Edit and accept, Reject (with reason), "Who is this?", and the research status buttons. The fact list is in
// `fact-review.tsx`.
import { useRef, useState, useTransition, type ReactNode } from "react";
import { useRouter } from "next/navigation";
import { PROOF_TYPES } from "@/modules/champions";
import { DFR_STAGES } from "@/modules/claims";
import type { PersonOption } from "@/modules/evidence/server";
import { Button, ChoiceList, Field, Input, Modal, Select, Small, Stack, TextArea, kitStyles as s, useToast } from "@/shared/kit";
import { requestNavCountsRefresh } from "@/shared/ui/nav-refresh";
import { STAGE_WORDS } from "@/shared/ui/words";
import { V7_REVIEW_WORDS } from "@/shared/ui/words-v7-admin";
import { REJECT_REASONS, type FieldValue, type RejectReason } from "../../rules/answers";
import { inWords } from "../../rules/value-check";
import {
  acceptAnswerGroupAction,
  acceptWithPersonAction,
  rejectAnswerGroupAction,
  searchPeopleForReviewAction,
  setResearchStatusAction,
  type ReviewActionResult,
} from "../../server/review-actions";
import type { ReviewAnswerView, ReviewGroupView } from "../../server/review-types";
import { FIELD_LABELS, REJECT_REASON_LABELS, REVIEW_LABELS } from "./labels";

const W = V7_REVIEW_WORDS.account;
const PROOF_TYPE_LABELS: Record<(typeof PROOF_TYPES)[number], string> = {
  quoted: "They are quoted",
  named_in_case_study: "Named on the page",
  speaking: "Speaking at an event",
  filmed: "Filmed",
  posting: "Posting about it",
  signing: "Signing a document",
};
const fieldLabel = (f: string) => FIELD_LABELS[f] ?? f;
function valueLabel(field: string, value: string): string {
  if (field === "stage" && (DFR_STAGES as readonly string[]).includes(value))
    return STAGE_WORDS[value as keyof typeof STAGE_WORDS].label;
  if (field === "proofType" && value in PROOF_TYPE_LABELS)
    return PROOF_TYPE_LABELS[value as keyof typeof PROOF_TYPE_LABELS];
  return value;
}

/** The words with each value found in them in bold. */
export function Highlighted({ words, values }: { words: string; values: string[] }) {
  const lower = words.toLowerCase();
  const spans: { start: number; end: number }[] = [];
  for (const v of values) {
    const needle = v.trim().toLowerCase();
    if (!needle) continue;
    const at = lower.indexOf(needle);
    if (
      at >= 0 &&
      !spans.some((x) => at < x.end && at + needle.length > x.start)
    )
      spans.push({ start: at, end: at + needle.length });
  }
  spans.sort((a, b) => a.start - b.start);
  const parts: ReactNode[] = [];
  let pos = 0;
  spans.forEach((x, i) => {
    if (x.start > pos) parts.push(words.slice(pos, x.start));
    parts.push(<b key={i}>{words.slice(x.start, x.end)}</b>);
    pos = x.end;
  });
  if (pos < words.length) parts.push(words.slice(pos));
  return <span>“{parts}”</span>;
}

export function wordsBlocks(answers: ReviewAnswerView[]) {
  const out: {
    words: string;
    english: string | null;
    rows: ReviewAnswerView[];
  }[] = [];
  for (const a of answers) {
    const hit = out.find((b) => b.words === a.words);
    if (hit) hit.rows.push(a);
    else out.push({ words: a.words, english: a.wordsEnglish, rows: [a] });
  }
  return out;
}

/** Toast + refresh after a review action; returns the result for chaining. */
export function useAfter() {
  const router = useRouter();
  const toast = useToast();
  /** `partial`: some of a bulk run was done (refresh as a success) but the toast says what was not done. */
  return (r: ReviewActionResult, opts: { partial?: boolean } = {}): ReviewActionResult => {
    if (r.ok) {
      toast(r.message, opts.partial ? "error" : undefined);
      requestNavCountsRefresh();
      router.refresh();
    } else toast(r.message, "error");
    return r;
  };
}

/** Header buttons: Mark being researched / Mark researched (audited RPC). */
export function ResearchStatusButtons({ accountId, status }: { accountId: string; status: "not_researched" | "researching" | "researched" }) {
  const after = useAfter();
  const [pending, start] = useTransition();
  const set = (next: "researching" | "researched") => start(async () => void after(await setResearchStatusAction({ accountId, status: next })));
  return (
    <>
      {status === "not_researched" ? (
        <Button variant="text" disabled={pending} onClick={() => set("researching")}>
          {REVIEW_LABELS.markResearching}
        </Button>
      ) : null}
      {status !== "researched" ? (
        <Button disabled={pending} onClick={() => set("researched")}>
          {REVIEW_LABELS.markResearched}
        </Button>
      ) : null}
    </>
  );
}


export function RejectModal({
  answerIds,
  summary,
  accountId,
  after,
}: {
  answerIds: string[];
  summary: string;
  accountId: string;
  after: (r: ReviewActionResult) => ReviewActionResult;
}) {
  const [pending, start] = useTransition();
  return (
    <Modal
      trigger={W.reject}
      triggerVariant="secondary"
      title={W.rejectTitle}
      description={summary}
    >
      {(close) => (
        <form
          onSubmit={(e) => {
            e.preventDefault();
            const fd = new FormData(e.currentTarget);
            const reason = REJECT_REASONS.find(
              (r) => r === fd.get("reason"),
            ) as RejectReason | undefined;
            if (!reason) return;
            const noteText = String(fd.get("note") ?? "").trim();
            start(async () => {
              // The action takes at most 50 rows; a fact on many pages is rejected in parts.
              let last: ReviewActionResult = { ok: false, message: "Nothing to reject." };
              for (let i = 0; i < answerIds.length; i += 50) {
                last = await rejectAnswerGroupAction({
                  accountId,
                  answerIds: answerIds.slice(i, i + 50),
                  reason,
                  note: noteText || undefined,
                });
                if (!last.ok) break;
              }
              const r = after(last);
              if (r.ok) close();
            });
          }}
        >
          <Stack gap={3}>
            <fieldset style={{ border: 0, padding: 0, margin: 0 }}>
              <legend className={s.small}>{W.rejectReason}</legend>
              <ChoiceList
                name="reason"
                choices={REJECT_REASONS.map((r) => ({
                  value: r,
                  label: REJECT_REASON_LABELS[r],
                }))}
              />
            </fieldset>
            <Field label={W.rejectNote}>
              <TextArea name="note" rows={2} maxLength={500} />
            </Field>
            <Small>A rejected answer is never suggested again.</Small>
            <div className={s.row} style={{ justifyContent: "flex-end" }}>
              <Button variant="text" onClick={close}>
                {W.cancel}
              </Button>
              <Button type="submit" variant="primary" disabled={pending}>
                {W.reject}
              </Button>
            </div>
          </Stack>
        </form>
      )}
    </Modal>
  );
}

export function EditModal({
  group: g,
  accountId,
  after,
}: {
  group: ReviewGroupView;
  accountId: string;
  after: (r: ReviewActionResult) => ReviewActionResult;
}) {
  const [pending, start] = useTransition();
  const [values, setValues] = useState<Record<string, string>>(() =>
    Object.fromEntries(g.editable.map((e) => [e.field, e.value])),
  );
  const wordsOf = (field: string) =>
    field === "date"
      ? (g.date?.words ?? "")
      : (g.answers.find((a) => a.field === field)?.words ??
        g.answers.map((a) => a.words).join(" "));
  const changed: Record<string, FieldValue> = {};
  const problems: string[] = [];
  for (const e of g.editable) {
    const raw = (values[e.field] ?? "").trim();
    if (raw === e.value.trim() || raw === "") continue;
    const v: FieldValue = e.kind === "number" ? Number.parseInt(raw, 10) : raw;
    if (e.kind === "number" && !Number.isFinite(v)) {
      problems.push(e.field);
      continue;
    }
    const chosen =
      e.kind === "stage" ||
      e.kind === "proofType" ||
      e.kind === "championRole" ||
      e.kind === "vendor";
    if (!chosen && !inWords(e.field, v, wordsOf(e.field)))
      problems.push(e.field);
    changed[e.field] = v;
  }
  const set = (field: string, v: string) =>
    setValues((p) => ({ ...p, [field]: v }));
  return (
    <Modal
      trigger={W.edit}
      triggerVariant="secondary"
      title={REVIEW_LABELS.editTitle}
      description={REVIEW_LABELS.editIntro}
    >
      {(close) => (
        <Stack gap={3}>
          {wordsBlocks([...g.answers, ...(g.date ? [g.date] : [])]).map((b) => (
            <Highlighted
              key={b.words}
              words={b.words}
              values={b.rows.map((r) => r.value)}
            />
          ))}
          {g.editable.map((e) => {
            const label = fieldLabel(e.field);
            const value = values[e.field] ?? "";
            if (
              e.kind === "vendor" ||
              e.kind === "stage" ||
              e.kind === "proofType"
            ) {
              const opts =
                e.kind === "vendor"
                  ? (e.options ?? [])
                  : e.kind === "stage"
                    ? [...DFR_STAGES]
                    : [...PROOF_TYPES];
              return (
                <Field
                  key={e.field}
                  label={label}
                  hint={
                    e.kind === "vendor" ? REVIEW_LABELS.vendorHelp : undefined
                  }
                >
                  <Select
                    value={value}
                    onChange={(ev) => set(e.field, ev.target.value)}
                    placeholder={
                      e.kind === "vendor" ? REVIEW_LABELS.vendorPlaceholder : ""
                    }
                    options={opts.map((o) => ({
                      value: o,
                      label: valueLabel(e.field, o),
                    }))}
                  />
                </Field>
              );
            }
            return (
              <Field
                key={e.field}
                label={label}
                hint={
                  e.kind === "date"
                    ? "Like 2026-06-18, 2026-06 or 2026, as the words state it."
                    : undefined
                }
                error={
                  problems.includes(e.field)
                    ? REVIEW_LABELS.valueNotInWords(label)
                    : undefined
                }
              >
                <Input
                  type={e.kind === "number" ? "number" : "text"}
                  value={value}
                  onChange={(ev) => set(e.field, ev.target.value)}
                />
              </Field>
            );
          })}
          <div className={s.row} style={{ justifyContent: "flex-end" }}>
            <Button variant="text" onClick={close}>
              {W.cancel}
            </Button>
            <Button
              variant="primary"
              disabled={pending || problems.length > 0}
              onClick={() =>
                start(async () => {
                  const r = after(
                    await acceptAnswerGroupAction({
                      accountId,
                      answerIds: g.answerIds,
                      edits: changed,
                    }),
                  );
                  if (r.ok) close();
                })
              }
            >
              {REVIEW_LABELS.editConfirm}
            </Button>
          </div>
        </Stack>
      )}
    </Modal>
  );
}

/** A Who leads suggestion with no person yet: a new person (name on the page) or someone we have, then accept. */
export function WhoIsThis({
  group: g,
  accountId,
  after,
}: {
  group: ReviewGroupView;
  accountId: string;
  after: (r: ReviewActionResult) => ReviewActionResult;
}) {
  const [pending, start] = useTransition();
  const [name, setName] = useState(g.personGuess ?? "");
  const [hits, setHits] = useState<PersonOption[] | null>(null);
  const timer = useRef<ReturnType<typeof setTimeout> | null>(null);
  const search = (q: string) => {
    if (timer.current) clearTimeout(timer.current);
    if (q.trim().length < 2) return setHits(null);
    timer.current = setTimeout(
      async () => setHits(await searchPeopleForReviewAction({ q })),
      300,
    );
  };
  const pick = (
    person: { fullName: string } | { existingId: string },
    close: () => void,
  ) =>
    start(async () => {
      const r = after(
        await acceptWithPersonAction({
          accountId,
          answerIds: g.answerIds,
          person,
        }),
      );
      if (r.ok) close();
    });
  return (
    <Modal
      trigger={W.accept}
      title={REVIEW_LABELS.whoIsThis}
      description={REVIEW_LABELS.whoIsThisHelp}
    >
      {(close) => (
        <Stack gap={4}>
          <Field
            label={REVIEW_LABELS.personNameLabel}
            hint={REVIEW_LABELS.personNameHelp}
          >
            <Input value={name} onChange={(e) => setName(e.target.value)} />
          </Field>
          <div>
            <Button
              variant="primary"
              disabled={pending || name.trim().length < 3}
              onClick={() => pick({ fullName: name.trim() }, close)}
            >
              {REVIEW_LABELS.addAndAccept}
            </Button>
          </div>
          <Field label={REVIEW_LABELS.searchPeople}>
            <Input
              type="search"
              placeholder="Type at least 2 letters"
              onChange={(e) => search(e.target.value)}
            />
          </Field>
          {hits !== null && hits.length === 0 ? (
            <Small>{REVIEW_LABELS.noPeopleFound}</Small>
          ) : null}
          {(hits ?? []).map((p) => (
            <div
              key={p.id}
              className={s.row}
              style={{ justifyContent: "space-between" }}
            >
              <span>
                {p.name} {p.detail ? <Small>{p.detail}</Small> : null}
              </span>
              <Button
                disabled={pending}
                onClick={() => pick({ existingId: p.id }, close)}
              >
                {REVIEW_LABELS.pickAndAccept}
              </Button>
            </div>
          ))}
          <div className={s.row} style={{ justifyContent: "flex-end" }}>
            <Button variant="text" onClick={close}>
              {W.cancel}
            </Button>
          </div>
        </Stack>
      )}
    </Modal>
  );
}
