"use client";

import { useState, useTransition, type ReactNode } from "react";
import {
  ActionList,
  ActionListItem,
  Alert,
  Badge,
  Box,
  Button,
  Dropdown,
  DropdownOverlay,
  Modal,
  ModalBody,
  ModalFooter,
  ModalHeader,
  SelectInput,
  SparklesIcon,
  Text,
  TextArea,
  TextInput,
  Tooltip,
  TooltipInteractiveWrapper,
  UserIcon,
} from "@razorpay/blade/components";
import { ACTION_ICONS } from "@/shared/ui/action-icons";
import { PROOF_TYPES } from "@/modules/champions";
import { DFR_STAGES } from "@/modules/claims";
import { PageTitleLink } from "@/shared/ui/page-title-link";
import { STAGE_WORDS, TIER_WORDS } from "@/shared/ui/words";
import { REJECT_REASONS, type FieldValue, type RejectReason } from "../../rules/answers";
import { inWords } from "../../rules/value-check";
import { WhoIsThis, type PersonPick } from "./who-is-this";
import type { ReviewActionResult } from "../../server/review-actions";
import type { ReviewAnswerView, ReviewGroupView } from "../../server/review-types";
import {
  FIELD_LABELS,
  ORIGIN_LABELS,
  REJECT_REASON_LABELS,
  REVIEW_LABELS,
  VERDICT_LABELS,
} from "./labels";

const PROOF_TYPE_LABELS: Record<(typeof PROOF_TYPES)[number], string> = {
  quoted: "They are quoted",
  named_in_case_study: "Named on the page",
  speaking: "Speaking at an event",
  filmed: "Filmed",
  posting: "Posting about it",
  signing: "Signing a document",
};

const fieldLabel = (field: string) => FIELD_LABELS[field] ?? field;

function valueLabel(field: string, value: string): string {
  if (field === "stage" && (DFR_STAGES as readonly string[]).includes(value)) return STAGE_WORDS[value as keyof typeof STAGE_WORDS].label;
  if (field === "proofType" && value in PROOF_TYPE_LABELS) return PROOF_TYPE_LABELS[value as keyof typeof PROOF_TYPE_LABELS];
  return value;
}

/** The words with every value found in them shown strong (case-insensitive). */
function HighlightedWords({ words, values }: { words: string; values: string[] }) {
  const lower = words.toLowerCase();
  const spans: { start: number; end: number }[] = [];
  for (const v of values) {
    const needle = v.trim().toLowerCase();
    if (needle.length < 1) continue;
    const at = lower.indexOf(needle);
    if (at >= 0 && !spans.some((s) => at < s.end && at + needle.length > s.start)) spans.push({ start: at, end: at + needle.length });
  }
  spans.sort((a, b) => a.start - b.start);
  const parts: ReactNode[] = [];
  let pos = 0;
  spans.forEach((s, i) => {
    if (s.start > pos) parts.push(words.slice(pos, s.start));
    parts.push(
      <Text key={i} as="span" size="small" weight="semibold" color="feedback.text.positive.intense">
        {words.slice(s.start, s.end)}
      </Text>,
    );
    pos = s.end;
  });
  if (pos < words.length) parts.push(words.slice(pos));
  return (
    <Text size="small">
      <em>“{parts}”</em>
    </Text>
  );
}

/** The reader's English rendering of non-English words: a reading aid, the original stays the proof. */
function InEnglish({ text }: { text: string | null }) {
  if (!text) return null;
  return (
    <Text size="xsmall" color="surface.text.gray.muted">
      {`${REVIEW_LABELS.inEnglish} ${text}`}
    </Text>
  );
}

function OriginBadge({ origin }: { origin: ReviewGroupView["origin"] }) {
  return (
    <Badge size="xsmall" color="neutral" icon={origin === "ai" ? SparklesIcon : UserIcon}>
      {ORIGIN_LABELS[origin]}
    </Badge>
  );
}

function VerdictFlag({ verdict, note }: { verdict: ReviewGroupView["verdict"]; note: string | null }) {
  if (!verdict) return null;
  const w = VERDICT_LABELS[verdict];
  const badge = (
    <Badge size="xsmall" color={w.color}>
      {w.label}
    </Badge>
  );
  if (!note) return badge;
  return (
    <Tooltip content={note}>
      <TooltipInteractiveWrapper>{badge}</TooltipInteractiveWrapper>
    </Tooltip>
  );
}

/** Rows of one group that share the same words are shown once, with their values. */
function wordsBlocks(answers: ReviewAnswerView[]): { words: string; rows: ReviewAnswerView[] }[] {
  const out: { words: string; rows: ReviewAnswerView[] }[] = [];
  for (const a of answers) {
    const hit = out.find((b) => b.words === a.words);
    if (hit) hit.rows.push(a);
    else out.push({ words: a.words, rows: [a] });
  }
  return out;
}

// ---------------------------------------------------------------------------
// Edit
// ---------------------------------------------------------------------------

function EditModal({
  group,
  isPending,
  error,
  onClose,
  onAccept,
}: {
  group: ReviewGroupView;
  isPending: boolean;
  error: string | null;
  onClose: () => void;
  onAccept: (edits: Record<string, FieldValue>) => void;
}) {
  const [values, setValues] = useState<Record<string, string>>(() =>
    Object.fromEntries(group.editable.map((e) => [e.field, e.value])),
  );
  const wordsOf = (field: string) =>
    field === "date"
      ? (group.date?.words ?? "")
      : (group.answers.find((a) => a.field === field)?.words ?? group.answers.map((a) => a.words).join(" "));

  const changed: Record<string, FieldValue> = {};
  const problems: string[] = [];
  for (const e of group.editable) {
    const raw = (values[e.field] ?? "").trim();
    if (raw === e.value.trim() || raw === "") continue;
    const v: FieldValue = e.kind === "number" ? Number.parseInt(raw, 10) : raw;
    if (e.kind === "number" && !Number.isFinite(v)) {
      problems.push(fieldLabel(e.field));
      continue;
    }
    // Picked from a list (the vendor list is the page's vendors + Unknown; the server re-checks them).
    const chosen = e.kind === "stage" || e.kind === "proofType" || e.kind === "championRole" || e.kind === "vendor";
    if (!chosen && !inWords(e.field, v, wordsOf(e.field))) problems.push(fieldLabel(e.field));
    changed[e.field] = v;
  }
  const set = (field: string) => (v: string) => setValues((prev) => ({ ...prev, [field]: v }));

  return (
    <Modal isOpen onDismiss={onClose} size="medium" accessibilityLabel={REVIEW_LABELS.editTitle}>
      <ModalHeader title={REVIEW_LABELS.editTitle} subtitle={REVIEW_LABELS.editIntro} />
      <ModalBody>
        <Box display="flex" flexDirection="column" gap="spacing.4">
          {wordsBlocks([...group.answers, ...(group.date ? [group.date] : [])]).map((b) => (
            <Box key={b.words} paddingLeft="spacing.4" borderLeftWidth="thick" borderLeftColor="surface.border.gray.muted" minWidth="0px">
              <HighlightedWords words={b.words} values={b.rows.map((r) => r.value)} />
            </Box>
          ))}
          {group.editable.map((e) => {
            const value = values[e.field] ?? "";
            const label = fieldLabel(e.field);
            if (e.kind === "vendor") {
              return (
                <Dropdown key={e.field} selectionType="single">
                  <SelectInput
                    label={label}
                    value={value || undefined}
                    placeholder={REVIEW_LABELS.vendorPlaceholder}
                    helpText={REVIEW_LABELS.vendorHelp}
                    onChange={({ values: v }) => set(e.field)(v[0] ?? "")}
                  />
                  <DropdownOverlay>
                    <ActionList>
                      {(e.options ?? []).map((o) => (
                        <ActionListItem key={o} value={o} title={o} />
                      ))}
                    </ActionList>
                  </DropdownOverlay>
                </Dropdown>
              );
            }
            if (e.kind === "stage" || e.kind === "proofType") {
              const options: readonly string[] = e.kind === "stage" ? DFR_STAGES : PROOF_TYPES;
              return (
                <Dropdown key={e.field} selectionType="single">
                  <SelectInput
                    label={label}
                    value={value || undefined}
                    onChange={({ values: v }) => set(e.field)(v[0] ?? "")}
                  />
                  <DropdownOverlay>
                    <ActionList>
                      {options.map((o) => (
                        <ActionListItem key={o} value={o} title={valueLabel(e.field, o)} />
                      ))}
                    </ActionList>
                  </DropdownOverlay>
                </Dropdown>
              );
            }
            const bad = problems.includes(label);
            return (
              <TextInput
                key={e.field}
                label={label}
                type={e.kind === "number" ? "number" : "text"}
                value={value}
                helpText={e.kind === "date" ? "Like 2026-06-18, 2026-06 or 2026, as the words state it." : undefined}
                validationState={bad ? "error" : "none"}
                errorText={REVIEW_LABELS.valueNotInWords(label)}
                onChange={({ value: v }) => set(e.field)(v ?? "")}
              />
            );
          })}
          {e2(error)}
        </Box>
      </ModalBody>
      <ModalFooter>
        <Box display="flex" justifyContent="flex-end" gap="spacing.3">
          <Button variant="tertiary" onClick={onClose} isDisabled={isPending}>
            {REVIEW_LABELS.cancel}
          </Button>
          <Button variant="primary" icon={ACTION_ICONS.accept} isLoading={isPending} isDisabled={problems.length > 0} onClick={() => onAccept(changed)}>
            {REVIEW_LABELS.editConfirm}
          </Button>
        </Box>
      </ModalFooter>
    </Modal>
  );
}

const e2 = (error: string | null) =>
  error ? <Alert color="negative" emphasis="subtle" isFullWidth isDismissible={false} description={error} /> : null;

// ---------------------------------------------------------------------------
// Reject
// ---------------------------------------------------------------------------

function RejectModal({
  summary,
  isPending,
  error,
  onClose,
  onReject,
}: {
  summary: string;
  isPending: boolean;
  error: string | null;
  onClose: () => void;
  onReject: (reason: RejectReason, note: string) => void;
}) {
  const [reason, setReason] = useState<RejectReason | null>(null);
  const [note, setNote] = useState("");
  const [touched, setTouched] = useState(false);
  return (
    <Modal isOpen onDismiss={onClose} size="small" accessibilityLabel={REVIEW_LABELS.rejectTitle}>
      <ModalHeader title={REVIEW_LABELS.rejectTitle} subtitle={summary} />
      <ModalBody>
        <Box display="flex" flexDirection="column" gap="spacing.4">
          <Dropdown selectionType="single">
            <SelectInput
              label={REVIEW_LABELS.rejectReason}
              necessityIndicator="required"
              isRequired
              placeholder="Pick a reason"
              value={reason ?? undefined}
              validationState={touched && !reason ? "error" : "none"}
              errorText="Pick a reason."
              onChange={({ values }) => setReason(REJECT_REASONS.find((r) => r === values[0]) ?? null)}
            />
            <DropdownOverlay>
              <ActionList>
                {REJECT_REASONS.map((r) => (
                  <ActionListItem key={r} value={r} title={REJECT_REASON_LABELS[r]} />
                ))}
              </ActionList>
            </DropdownOverlay>
          </Dropdown>
          <TextArea
            label={REVIEW_LABELS.rejectNote}
            value={note}
            maxCharacters={500}
            numberOfLines={2}
            onChange={({ value }) => setNote(value ?? "")}
          />
          <Text size="small" color="surface.text.gray.muted">
            A rejected answer is never suggested again.
          </Text>
          {e2(error)}
        </Box>
      </ModalBody>
      <ModalFooter>
        <Box display="flex" justifyContent="flex-end" gap="spacing.3">
          <Button variant="tertiary" onClick={onClose} isDisabled={isPending}>
            {REVIEW_LABELS.cancel}
          </Button>
          <Button
            variant="primary"
            icon={ACTION_ICONS.reject}
            isLoading={isPending}
            onClick={() => {
              setTouched(true);
              if (reason) onReject(reason, note.trim());
            }}
          >
            {REVIEW_LABELS.rejectConfirm}
          </Button>
        </Box>
      </ModalFooter>
    </Modal>
  );
}

// ---------------------------------------------------------------------------
// The card
// ---------------------------------------------------------------------------

export type GroupHandlers = {
  accept: (group: ReviewGroupView, edits: Record<string, FieldValue>) => Promise<ReviewActionResult>;
  acceptWithPerson: (group: ReviewGroupView, person: PersonPick) => Promise<ReviewActionResult>;
  reject: (group: ReviewGroupView, reason: RejectReason, note: string) => Promise<ReviewActionResult>;
};

/** One proposed fact: its words, its page, where it came from, and Accept · Edit · Reject. */
export function GroupCard({ group, handlers }: { group: ReviewGroupView; handlers: GroupHandlers }) {
  const [dialog, setDialog] = useState<"edit" | "reject" | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isPending, start] = useTransition();

  const run = (call: () => Promise<ReviewActionResult>) => {
    setError(null);
    start(async () => {
      const r = await call();
      if (r.ok) setDialog(null);
      else setError(r.message);
    });
  };

  const blocked = group.blocker !== null;
  const canEdit = group.editable.length > 0 && group.question !== "date";
  const tier = group.page ? TIER_WORDS[group.page.tier] : null;

  return (
    <Box
      display="flex"
      flexDirection="column"
      gap="spacing.3"
      padding="spacing.4"
      borderRadius="medium"
      borderWidth="thin"
      borderColor={group.verdict === "wrong" || group.verdict === "not_supported" ? "surface.border.gray.normal" : "surface.border.gray.muted"}
      minWidth="0px"
    >
      <Box display="flex" flexWrap="wrap" gap="spacing.2" alignItems="center">
        <Box minWidth="0px" flex="1 1 200px">
          <Text size="medium" weight="semibold">
            {group.summary}
          </Text>
        </Box>
        <OriginBadge origin={group.origin} />
        <VerdictFlag verdict={group.verdict} note={group.answers.find((a) => a.verifierNote)?.verifierNote ?? null} />
        {group.conflict && (
          <Badge size="xsmall" color="notice">
            Disagrees with another source
          </Badge>
        )}
      </Box>

      <Box display="flex" flexDirection="column" gap="spacing.2" minWidth="0px">
        {wordsBlocks(group.answers).map((b) => (
          <Box key={b.words} display="flex" flexDirection="column" gap="spacing.1" paddingLeft="spacing.4" borderLeftWidth="thick" borderLeftColor="surface.border.gray.muted" minWidth="0px">
            <Text size="xsmall" color="surface.text.gray.muted">
              {b.rows.map((r) => `${fieldLabel(r.field)}: ${valueLabel(r.field, r.value)}`).join(" · ")}
            </Text>
            <HighlightedWords words={b.words} values={b.rows.map((r) => r.value)} />
            <InEnglish text={b.rows.find((r) => r.wordsEnglish)?.wordsEnglish ?? null} />
          </Box>
        ))}
        {group.date && (
          <Box display="flex" flexDirection="column" gap="spacing.1" paddingLeft="spacing.4" borderLeftWidth="thick" borderLeftColor="surface.border.gray.muted" minWidth="0px">
            <Text size="xsmall" color="surface.text.gray.muted">
              {`${fieldLabel("date")}: ${group.date.value}`}
            </Text>
            <HighlightedWords words={group.date.words} values={[]} />
            <InEnglish text={group.date.wordsEnglish} />
          </Box>
        )}
      </Box>

      {group.page && (
        <Box display="flex" flexDirection="column" gap="spacing.1" minWidth="0px">
          <PageTitleLink title={group.page.title} url={group.page.url} href={group.page.href} size="small" />
          <Box display="flex" flexWrap="wrap" gap="spacing.2" alignItems="center">
            {tier && (
              <Tooltip content={tier.hint}>
                <TooltipInteractiveWrapper>
                  <Badge size="xsmall" color="neutral">
                    {tier.label}
                  </Badge>
                </TooltipInteractiveWrapper>
              </Tooltip>
            )}
            {group.page.seen && (
              <Text size="xsmall" color="surface.text.gray.muted">
                {group.page.seen}
              </Text>
            )}
          </Box>
        </Box>
      )}

      {group.blocker?.problem === "need_person" ? (
        <WhoIsThis guess={group.personGuess} isPending={isPending} onPick={(p) => run(() => handlers.acceptWithPerson(group, p))} />
      ) : group.blocker?.problem === "date_only" ? (
        <Text size="small" color="surface.text.gray.muted">
          {REVIEW_LABELS.dateOnly}
        </Text>
      ) : group.blocker ? (
        <Text size="small" color="feedback.text.notice.intense">
          {group.blocker.message}
        </Text>
      ) : null}
      {group.dateLeftOpen && (
        <Text size="small" color="surface.text.gray.muted">
          {REVIEW_LABELS.dateOtherPage}
        </Text>
      )}
      {!dialog && e2(error)}

      <Box display="flex" flexWrap="wrap" gap="spacing.3">
        {group.question !== "date" && (
          <Button
            variant="secondary"
            size="small"
            icon={ACTION_ICONS.accept}
            isLoading={isPending && dialog === null}
            isDisabled={blocked || isPending}
            onClick={() => run(() => handlers.accept(group, {}))}
          >
            {REVIEW_LABELS.accept}
          </Button>
        )}
        {canEdit && (
          <Button
            variant="tertiary"
            size="small"
            icon={ACTION_ICONS.edit}
            isDisabled={isPending || group.blocker?.problem === "need_person"}
            onClick={() => {
              setError(null);
              setDialog("edit");
            }}
          >
            {REVIEW_LABELS.edit}
          </Button>
        )}
        <Button
          variant="tertiary"
          size="small"
          icon={ACTION_ICONS.reject}
          isDisabled={isPending}
          onClick={() => {
            setError(null);
            setDialog("reject");
          }}
        >
          {REVIEW_LABELS.reject}
        </Button>
      </Box>

      {dialog === "edit" && (
        <EditModal
          group={group}
          isPending={isPending}
          error={error}
          onClose={() => setDialog(null)}
          onAccept={(edits) => run(() => handlers.accept(group, edits))}
        />
      )}
      {dialog === "reject" && (
        <RejectModal
          summary={group.summary}
          isPending={isPending}
          error={error}
          onClose={() => setDialog(null)}
          onReject={(reason, note) => run(() => handlers.reject(group, reason, note))}
        />
      )}
    </Box>
  );
}
