"use client";

import { useState, useTransition } from "react";
import {
  ActionList,
  ActionListItem,
  Box,
  Button,
  Dropdown,
  DropdownOverlay,
  SearchIcon,
  SelectInput,
  Text,
  TextInput,
  useTheme,
} from "@razorpay/blade/components";
import { ACTION_ICONS } from "@/shared/ui/action-icons";
import type { SelectedText } from "@/shared/ui/text-selection-toolbar";
import { searchQuoteSubjects } from "../../server/write/actions";
import type { SubjectOption } from "../../server/write/types";

/** The selected quote, read-only, with its prefix/suffix anchors muted around it. */
export function QuoteBlock({ quote }: { quote: SelectedText }) {
  return (
    <Box
      padding="spacing.4"
      borderRadius="medium"
      backgroundColor="surface.background.gray.moderate"
      borderLeftWidth="thick"
      borderLeftColor="surface.border.primary.normal"
    >
      <Text size="small">
        {quote.prefix && (
          <Text as="span" size="small" color="surface.text.gray.muted">
            {`…${quote.prefix}`}
          </Text>
        )}
        <Text as="span" size="small" weight="semibold">
          {quote.rawText}
        </Text>
        {quote.suffix && (
          <Text as="span" size="small" color="surface.text.gray.muted">
            {`${quote.suffix}…`}
          </Text>
        )}
      </Text>
    </Box>
  );
}

/** One big answer card (label + hint) for a one-question step. */
export function BigChoice({ label, hint, onClick }: { label: string; hint?: string; onClick: () => void }) {
  const { theme } = useTheme();
  return (
    <button
      type="button"
      onClick={onClick}
      style={{
        display: "flex",
        flexDirection: "column",
        alignItems: "flex-start",
        gap: theme.spacing[1],
        textAlign: "left",
        cursor: "pointer",
        padding: theme.spacing[5],
        borderRadius: theme.border.radius.medium,
        borderStyle: "solid",
        borderWidth: theme.border.width.thin,
        borderColor: theme.colors.surface.border.gray.muted,
        backgroundColor: theme.colors.surface.background.gray.moderate,
        color: "inherit",
        font: "inherit",
        width: "100%",
      }}
    >
      <Text weight="semibold">{label}</Text>
      {hint && (
        <Text size="small" color="surface.text.gray.muted">
          {hint}
        </Text>
      )}
    </button>
  );
}

/** Controlled single SelectInput with field-level error. */
export function FieldSelect<V extends string>({
  label,
  value,
  options,
  onChange,
  helpText,
  errorText,
  isRequired,
  placeholder,
}: {
  label: string;
  value: V | null;
  options: readonly { value: V; title: string; description?: string }[];
  onChange: (value: V | null) => void;
  helpText?: string;
  errorText?: string;
  isRequired?: boolean;
  placeholder?: string;
}) {
  return (
    <Dropdown selectionType="single">
      <SelectInput
        label={label}
        value={value ?? ""}
        placeholder={placeholder}
        helpText={helpText}
        necessityIndicator={isRequired ? "required" : "none"}
        validationState={errorText ? "error" : "none"}
        errorText={errorText}
        onChange={({ values }) => onChange((values[0] as V | undefined) ?? null)}
      />
      <DropdownOverlay>
        <ActionList>
          {options.map((o) => (
            <ActionListItem key={o.value} title={o.title} description={o.description} value={o.value} />
          ))}
        </ActionList>
      </DropdownOverlay>
    </Dropdown>
  );
}

/**
 * Subject picker: the records linked on this page, plus a name search over
 * every organisation or person (≤ 20). A picked search hit joins the list.
 */
export function SubjectPicker({
  label,
  kind,
  linked,
  value,
  onChange,
  errorText,
}: {
  /** The question above the picker, e.g. "Which organisation?". */
  label?: string;
  kind: "account" | "person";
  linked: readonly SubjectOption[];
  value: string | null;
  onChange: (id: string | null) => void;
  errorText?: string;
}) {
  const [extra, setExtra] = useState<SubjectOption[]>([]);
  const [q, setQ] = useState("");
  const [hits, setHits] = useState<SubjectOption[] | null>(null);
  const [searchError, setSearchError] = useState<string | null>(null);
  const [isSearching, startSearch] = useTransition();
  const word = kind === "account" ? "organisation" : "person";

  const seen = new Set<string>();
  const options = [...linked, ...extra].filter((o) => (seen.has(o.id) ? false : (seen.add(o.id), true)));

  function run() {
    const term = q.trim();
    if (term.length < 2) {
      setSearchError("Type at least 2 letters.");
      return;
    }
    setSearchError(null);
    startSearch(async () => {
      const res = await searchQuoteSubjects({ kind, q: term });
      if (res.ok) setHits(res.hits);
      else {
        setHits(null);
        setSearchError(res.message);
      }
    });
  }

  function pick(o: SubjectOption) {
    setExtra((prev) => (prev.some((p) => p.id === o.id) ? prev : [...prev, o]));
    onChange(o.id);
    setHits(null);
    setQ("");
  }

  return (
    <Box display="flex" flexDirection="column" gap="spacing.3">
      {options.length > 0 ? (
        <FieldSelect
          label={label ?? (kind === "account" ? "Which organisation?" : "Who?")}
          isRequired
          value={value}
          options={options.map((o) => ({ value: o.id, title: o.name, description: o.detail ?? undefined }))}
          onChange={onChange}
          placeholder={`Pick the ${word}`}
          helpText={linked.length > 0 ? `Matched on this page first. Search to find any other ${word}.` : undefined}
          errorText={errorText}
        />
      ) : (
        <Text size="small" color={errorText ? "feedback.text.negative.intense" : "surface.text.gray.muted"}>
          {errorText ?? `No ${word} is matched on this page yet. Search for one below, or highlight the name first and match it.`}
        </Text>
      )}
      <Box display="flex" gap="spacing.3" alignItems="flex-end">
        <Box flex="1">
          <TextInput
            label={options.length > 0 ? `Not listed? Find the ${word}` : `Find the ${word}`}
            size="small"
            icon={SearchIcon}
            placeholder="Name"
            value={q}
            onChange={({ value: v }) => setQ(v ?? "")}
            onKeyDown={({ key, event }) => {
              if (key === "Enter") {
                event.preventDefault();
                run();
              }
            }}
            validationState={searchError ? "error" : "none"}
            errorText={searchError ?? undefined}
          />
        </Box>
        <Button icon={ACTION_ICONS.search} size="small" variant="secondary" isLoading={isSearching} onClick={run}>
          Search
        </Button>
      </Box>
      {hits && hits.length === 0 && (
        <Text size="small" color="surface.text.gray.muted">{`No ${word} matches “${q.trim()}”.`}</Text>
      )}
      {hits && hits.length > 0 && (
        <Box display="flex" flexDirection="column" gap="spacing.2">
          {hits.map((h) => (
            <Box key={h.id} display="flex" gap="spacing.3" alignItems="center" justifyContent="space-between">
              <Box minWidth="0px">
                <Text size="small" weight="semibold">
                  {h.name}
                </Text>
                {h.detail && (
                  <Text size="xsmall" color="surface.text.gray.muted">
                    {h.detail}
                  </Text>
                )}
              </Box>
              <Button icon={ACTION_ICONS.accept} size="xsmall" variant="tertiary" onClick={() => pick(h)} accessibilityLabel={`Choose ${h.name}`}>
                Choose
              </Button>
            </Box>
          ))}
        </Box>
      )}
    </Box>
  );
}
