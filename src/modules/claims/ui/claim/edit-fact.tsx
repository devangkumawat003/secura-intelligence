"use client";

import { useState } from "react";
import {
  Box,
  Button,
  Chip,
  ChipGroup,
  Modal,
  ModalBody,
  ModalFooter,
  ModalHeader,
  TextArea,
  TextInput,
} from "@razorpay/blade/components";
import { CLAIM_TYPE_SPECS } from "../../rules/claim-types";
import { DFR_STAGES, type DfrStage } from "../../rules/vocab";
import type { ClaimPageData } from "../../server/read/types";
import { editFactAction } from "../../server/write/edit";
import { DateChoice } from "../quote/date-choice";
import { NO_DATE_CHOICE, STAGE_LABELS, STAGE_ORDER, buildValue, valueFieldsFor, type DateChoiceValue } from "../quote/form-model";
import { FieldSelect } from "../quote/parts";
import { FeedbackAlert } from "./claim-actions";
import { useClaimAction } from "./use-action";
import { ACTION_ICONS } from "@/shared/ui/action-icons";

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
      <Button variant="secondary" size="small" icon={ACTION_ICONS.edit} onClick={open}>
        Edit
      </Button>
      {!isOpen && <FeedbackAlert feedback={feedback} />}
      <Modal isOpen={isOpen} onDismiss={() => setIsOpen(false)} size="medium" accessibilityLabel="Edit this fact">
        <ModalHeader title="Edit this fact" subtitle="Your change is marked as set by hand and is never overwritten automatically." />
        <ModalBody>
          <Box display="flex" flexDirection="column" gap="spacing.5">
            {spec.hasStage && (
              <ChipGroup
                label="Where are they with drones?"
                selectionType="single"
                value={stage ?? ""}
                onChange={({ values }) => {
                  const v = values[0];
                  setStage(v && (DFR_STAGES as readonly string[]).includes(v) ? (v as DfrStage) : null);
                }}
              >
                {STAGE_ORDER.map((s) => (
                  <Chip key={s} value={s}>
                    {STAGE_LABELS[s]}
                  </Chip>
                ))}
              </ChipGroup>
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
                <TextInput
                  key={f.key}
                  label={f.label.replace(" (optional)", "")}
                  name={f.key}
                  necessityIndicator={f.required ? "required" : "optional"}
                  type={f.kind === "number" ? "number" : "text"}
                  placeholder={f.placeholder}
                  value={inputs[f.key] ?? ""}
                  onChange={({ value }) => setInputs((prev) => ({ ...prev, [f.key]: value ?? "" }))}
                  helpText={f.help}
                />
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

            <TextArea
              label="Why are you changing it?"
              necessityIndicator="required"
              value={reason}
              onChange={({ value }) => setReason(value ?? "")}
              placeholder="e.g. The page says Dock 2, not Dock 3."
              numberOfLines={2}
              maxCharacters={500}
            />
            {localError && <FeedbackAlert feedback={{ tone: "negative", text: localError }} />}
            {isOpen && feedback?.tone === "negative" && <FeedbackAlert feedback={feedback} />}
          </Box>
        </ModalBody>
        <ModalFooter>
          <Box display="flex" justifyContent="flex-end" gap="spacing.3">
            <Button variant="tertiary" onClick={() => setIsOpen(false)} isDisabled={isPending}>
              Cancel
            </Button>
            <Button icon={ACTION_ICONS.save} variant="primary" onClick={save} isLoading={isPending}>
              Save change
            </Button>
          </Box>
        </ModalFooter>
      </Modal>
    </>
  );
}
