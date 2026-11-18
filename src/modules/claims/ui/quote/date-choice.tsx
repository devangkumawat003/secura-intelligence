"use client";

import { useId, type ReactNode } from "react";
import { Button } from "@/shared/kit";
import k from "@/shared/kit/kit.module.css";
import type { DatePrecision } from "../../rules/vocab";
import c from "../claims.module.css";
import { DATE_CHOICE_WORDS, PRECISION_LABELS, previewStatedDate, type DateChoiceValue } from "./form-model";
import { FieldSelect } from "./parts";

/**
 * "When did this happen?" in two choices (S-local-12): "The page doesn't say"
 * (no date; we show when it was seen) or "The page says when" (the person
 * copies the page's words; the date is read from them, never typed). The
 * person may make it less exact than the words, never more.
 */
export function DateChoice({
  value,
  onChange,
  suggestedWords,
  pagePicker,
  errorText,
  isDisabled,
}: {
  value: DateChoiceValue;
  onChange: (next: DateChoiceValue) => void;
  /** Date words found in the highlighted sentence, offered as one click. */
  suggestedWords?: string | null;
  /** Shown under "The page says when" (e.g. which proof page has the words). */
  pagePicker?: ReactNode;
  errorText?: string;
  isDisabled?: boolean;
}) {
  const name = useId();
  const preview = previewStatedDate(value.words, value.precision);
  const wordsError = errorText ?? (!preview.ok && preview.message ? preview.message : undefined);

  return (
    <div className={k.stack} style={{ gap: "var(--s3)" }}>
      <fieldset className={c.radioStack} disabled={isDisabled}>
        <legend>When did this happen?</legend>
        <label className={k.choice}>
          <input
            type="radio"
            name={name}
            value="none"
            checked={value.mode !== "stated"}
            onChange={() => onChange({ ...value, mode: "none" })}
          />
          <span className={k.stack} style={{ gap: 2 }}>
            <span>{DATE_CHOICE_WORDS.none.label}</span>
            <span className={k.small}>{DATE_CHOICE_WORDS.none.hint}</span>
          </span>
        </label>
        <label className={k.choice}>
          <input
            type="radio"
            name={name}
            value="stated"
            checked={value.mode === "stated"}
            onChange={() => onChange({ ...value, mode: "stated" })}
          />
          <span>{DATE_CHOICE_WORDS.stated.label}</span>
        </label>
      </fieldset>

      {value.mode === "stated" && (
        <div className={c.indent}>
          {pagePicker}
          <label className={k.field}>
            <span className={k.small}>The words on the page that say when (required)</span>
            <input
              className={k.control}
              placeholder="e.g. in June 2024"
              value={value.words}
              disabled={isDisabled}
              aria-invalid={wordsError ? true : undefined}
              onChange={(e) => onChange({ ...value, words: e.target.value })}
            />
            <span className={k.small}>{DATE_CHOICE_WORDS.stated.hint}</span>
            {wordsError ? <span className={k.errorText}>{wordsError}</span> : null}
          </label>
          {suggestedWords && suggestedWords !== value.words && (
            <div>
              <Button variant="text" disabled={isDisabled} onClick={() => onChange({ ...value, words: suggestedWords, precision: null })}>
                {`Use “${suggestedWords}” from the sentence you selected`}
              </Button>
            </div>
          )}
          {preview.ok && (
            <div className={k.stack} style={{ gap: "var(--s2)" }}>
              <span>{`The page says: ${preview.label}`}</span>
              {preview.allowed.length > 1 && (
                <FieldSelect<DatePrecision>
                  label="How exact?"
                  value={preview.precision}
                  options={preview.allowed.map((p) => ({ value: p, title: PRECISION_LABELS[p] }))}
                  onChange={(p) => onChange({ ...value, precision: p })}
                  helpText="You can keep it less exact than the words, never more."
                />
              )}
            </div>
          )}
        </div>
      )}
    </div>
  );
}
