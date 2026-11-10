"use client";

import type { ReactNode } from "react";
import { Box, Button, Radio, RadioGroup, Text, TextInput } from "@razorpay/blade/components";
import type { DatePrecision } from "../../rules/vocab";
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
  const preview = previewStatedDate(value.words, value.precision);
  const wordsError = errorText ?? (!preview.ok && preview.message ? preview.message : undefined);

  return (
    <Box display="flex" flexDirection="column" gap="spacing.3">
      <RadioGroup
        label="When did this happen?"
        value={value.mode}
        isDisabled={isDisabled}
        onChange={({ value: mode }) => onChange({ ...value, mode: mode === "stated" ? "stated" : "none" })}
      >
        <Radio value="none" helpText={DATE_CHOICE_WORDS.none.hint}>
          {DATE_CHOICE_WORDS.none.label}
        </Radio>
        <Radio value="stated">{DATE_CHOICE_WORDS.stated.label}</Radio>
      </RadioGroup>

      {value.mode === "stated" && (
        <Box display="flex" flexDirection="column" gap="spacing.3" paddingLeft="spacing.6">
          {pagePicker}
          <TextInput
            label="The words on the page that say when"
            necessityIndicator="required"
            placeholder="e.g. in June 2024"
            value={value.words}
            isDisabled={isDisabled}
            onChange={({ value: words }) => onChange({ ...value, words: words ?? "" })}
            helpText={DATE_CHOICE_WORDS.stated.hint}
            validationState={wordsError ? "error" : "none"}
            errorText={wordsError}
          />
          {suggestedWords && suggestedWords !== value.words && (
            <Box>
              <Button
                size="small"
                variant="tertiary"
                isDisabled={isDisabled}
                onClick={() => onChange({ ...value, words: suggestedWords, precision: null })}
              >
                {`Use “${suggestedWords}” from the sentence you selected`}
              </Button>
            </Box>
          )}
          {preview.ok && (
            <Box display="flex" flexDirection="column" gap="spacing.2">
              <Text size="small">{`The page says: ${preview.label}`}</Text>
              {preview.allowed.length > 1 && (
                <FieldSelect<DatePrecision>
                  label="How exact?"
                  value={preview.precision}
                  options={preview.allowed.map((p) => ({ value: p, title: PRECISION_LABELS[p] }))}
                  onChange={(p) => onChange({ ...value, precision: p })}
                  helpText="You can keep it less exact than the words, never more."
                />
              )}
            </Box>
          )}
        </Box>
      )}
    </Box>
  );
}
