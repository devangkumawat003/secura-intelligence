"use client";

import { useState } from "react";
import { Button, ControlledModal } from "@/shared/kit";
import k from "@/shared/kit/kit.module.css";
import { CLAIM_TYPE_SPECS } from "../../rules/claim-types";
import { DFR_STAGES, type DfrStage } from "../../rules/vocab";
import type { ClaimPageData } from "../../server/read/types";
import { editFactAction } from "../../server/write/edit";
import { DateChoice } from "../quote/date-choice";
import { NO_DATE_CHOICE, STAGE_LABELS, STAGE_ORDER, buildValue, valueFieldsFor, type DateChoiceValue } from "../quote/form-model";
import { FieldSelect } from "../quote/parts";
import { FeedbackAlert } from "./claim-actions";
import { useClaimAction } from "./use-action";
import c from "../claims.module.css";

const NOT_SET = "__not_set__";

const initialInputs = (claim: ClaimPageData) =>
  Object.fromEntries(
    valueFieldsFor(claim.claimType).map((f) => {
      const v = claim.valueRaw[f.key];
      return [f.key, typeof v === "string" || typeof v === "number" ? String(v) : ""];
    }),
  );

const initialDate = (claim: ClaimPageData): DateChoiceValue =>
  claim.eventDateIso && claim.dateWords
    ? { mode: "stated", words: claim.dateWords.words, precision: claim.datePrecision }
    : NO_DATE_CHOICE;

/**
 * "Edit" on the fact page: the type's guided fields, the stage for stage
 * facts, the date (the page doesn't say / the page says when) and a reason.
 * What a person changes is locked: automation never overwrites it.
 */
export function EditFactButton({ claim }: { claim: ClaimPageData }) {
  const [isOpen, setIsOpen] = useState(false);
  const [inputs, setInputs] = useState<Record<string, string>>(() => initialInputs(claim));
  const [stage, setStage] = useState<DfrStage | null>(claim.stage);
  const [date, setDate] = useState<DateChoiceValue>(() => initialDate(claim));
  const [dateItemId, setDateItemId] = useState<string | null>(claim.dateWords?.page.id ?? claim.proofPages[0]?.id ?? null);
  const [reason, setReason] = useState("");
  const [localError, setLocalError] = useState<string | null>(null);
  const { run, isPending, feedback, clearFeedback } = useClaimAction();
  const spec = CLAIM_TYPE_SPECS[claim.claimType];
  const fields = valueFieldsFor(claim.claimType);

  function open() {
    setInputs(initialInputs(claim));
    setStage(claim.stage);
    setDate(initialDate(claim));
    setDateItemId(claim.dateWords?.page.id ?? claim.proofPages[0]?.id ?? null);
    setReason("");
    setLocalError(null);
    clearFeedback();
    setIsOpen(true);
  }

  function save() {
    const built = buildValue(claim.claimType, inputs);
    if (built.problems.length > 0) return setLocalError(built.problems.map((p) => p.message).join(" "));
    if (reason.trim().length < 3) return setLocalError("Say why you changed it.");
    if (date.mode === "stated" && !dateItemId) return setLocalError("Pick the page that says when.");
    setLocalError(null);
    run(
      () =>
        editFactAction({
          claimId: claim.id,
          value: built.value,
          stage: spec.hasStage ? stage : null,
          date:
            date.mode === "stated" && dateItemId
              ? { mode: "stated", words: date.words, precision: date.precision, itemId: dateItemId }
              : { mode: "none" },
          reason: reason.trim(),
        }),
      () => setIsOpen(false),
    );
  }

  return (
    <>
      <Button variant="secondary" onClick={open}>
        Edit
      </Button>
      {!isOpen && <FeedbackAlert feedback={feedback} />}
      <ControlledModal
        isOpen={isOpen}
        onDismiss={() => setIsOpen(false)}
        wide
        title="Edit this fact"
        description="Your change is marked as set by hand and is never overwritten automatically."
        footer={
          <>
            <Button variant="text" onClick={() => setIsOpen(false)} disabled={isPending}>
              Cancel
            </Button>
            <Button variant="primary" onClick={save} disabled={isPending} aria-busy={isPending}>
              Save change
            </Button>
          </>
        }
      >
        <div className={k.stack} style={{ gap: "var(--s4)" }}>
          {spec.hasStage && (
            <fieldset className={c.radioRow}>
              <legend>Where are they with drones?</legend>
              {STAGE_ORDER.map((s) => (
                <label key={s} className={k.choice}>
                  <input
                    type="radio"
                    name="edit-fact-stage"
                    value={s}
                    checked={stage === s}
                    onChange={() => setStage((DFR_STAGES as readonly string[]).includes(s) ? (s as DfrStage) : null)}
                  />
                  <span>{STAGE_LABELS[s]}</span>
                </label>
              ))}
            </fieldset>
          )}

          {fields.map((f) =>
            f.kind === "select" ? (
              <FieldSelect
                key={f.key}
                label={f.label}
                isRequired={f.required}
                value={inputs[f.key] || (f.required ? null : NOT_SET)}
                options={[...(f.required ? [] : [{ value: NOT_SET, title: "Not sure" }]), ...(f.options ?? [])]}
                onChange={(v) => setInputs((prev) => ({ ...prev, [f.key]: !v || v === NOT_SET ? "" : v }))}
                helpText={f.help}
              />
            ) : (
              <label key={f.key} className={k.field}>
                <span className={k.small}>
                  {f.label.replace(" (optional)", "")}
                  {f.required ? " (required)" : " (optional)"}
                </span>
                <input
                  className={k.control}
                  name={f.key}
                  type={f.kind === "number" ? "number" : "text"}
                  placeholder={f.placeholder}
                  value={inputs[f.key] ?? ""}
                  onChange={(e) => setInputs((prev) => ({ ...prev, [f.key]: e.target.value }))}
                />
                {f.help ? <span className={k.small}>{f.help}</span> : null}
              </label>
            ),
          )}

          <DateChoice
            value={date}
            onChange={setDate}
            isDisabled={isPending}
            pagePicker={
              claim.proofPages.length > 0 ? (
                <FieldSelect
                  label="Which page says when?"
                  isRequired
                  value={dateItemId}
                  options={claim.proofPages.map((p) => ({ value: p.id, title: p.title }))}
                  onChange={setDateItemId}
                  helpText="Only pages that are proof for this fact."
                />
              ) : undefined
            }
          />

          <label className={k.field}>
            <span className={k.small}>Why are you changing it? (required)</span>
            <textarea
              className={k.control}
              value={reason}
              onChange={(e) => setReason(e.target.value)}
              placeholder="e.g. The page says Dock 2, not Dock 3."
              rows={2}
              maxLength={500}
            />
          </label>
          {localError && <FeedbackAlert feedback={{ tone: "negative", text: localError }} />}
          {isOpen && feedback?.tone === "negative" && <FeedbackAlert feedback={feedback} />}
        </div>
      </ControlledModal>
    </>
  );
}
