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
} from "@razorpay/blade/components";
import { ACTION_ICONS } from "@/shared/ui/action-icons";

const NONE = "__none__";

/** Controlled single select. `noneLabel` adds an option that maps to null. */
export function SimpleSelect<V extends string>({
  label,
  value,
  options,
  onChange,
  noneLabel,
  helpText,
  isRequired,
}: {
  label: string;
  value: V | null;
  options: { value: V; title: string }[];
  onChange: (value: V | null) => void;
  noneLabel?: string;
  helpText?: string;
  isRequired?: boolean;
}) {
  const all = noneLabel ? [{ value: NONE, title: noneLabel }, ...options] : options;
  return (
    <Dropdown selectionType="single">
      <SelectInput
        label={label}
        value={value ?? (noneLabel ? NONE : "")}
        helpText={helpText}
        necessityIndicator={isRequired ? "required" : "none"}
        onChange={({ values }) => {
          const v = values[0];
          onChange(!v || v === NONE ? null : (v as V));
        }}
      />
      <DropdownOverlay>
        <ActionList>
          {all.map((o) => (
            <ActionListItem key={o.value} title={o.title} value={o.value} />
          ))}
        </ActionList>
      </DropdownOverlay>
    </Dropdown>
  );
}

type Option = { id: string; name: string; detail: string | null };

/** Search box + results; picking a result marks it selected. No <form> (it sits inside modals). */
export function SearchPick<T extends Option>({
  label,
  placeholder,
  search,
  selected,
  onPick,
}: {
  label: string;
  placeholder: string;
  search: (input: { q: string }) => Promise<T[]>;
  selected: T | null;
  onPick: (option: T) => void;
}) {
  const [q, setQ] = useState("");
  const [results, setResults] = useState<T[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  function run() {
    const query = q.trim();
    if (query.length < 2) {
      setError("Type at least 2 characters.");
      return;
    }
    setError(null);
    startTransition(async () => {
      try {
        setResults(await search({ q: query }));
      } catch (err) {
        setResults(null);
        setError(err instanceof Error ? err.message : "The search did not work. Try again.");
      }
    });
  }

  return (
    <Box display="flex" flexDirection="column" gap="spacing.3">
      <Box display="flex" gap="spacing.3" alignItems="flex-end">
        <Box flex="1">
          <TextInput
            label={label}
            placeholder={placeholder}
            icon={SearchIcon}
            value={q}
            onChange={({ value }) => setQ(value ?? "")}
            onKeyDown={({ key, event }) => {
              if (key === "Enter") {
                event.preventDefault();
                run();
              }
            }}
            validationState={error ? "error" : "none"}
            errorText={error ?? undefined}
          />
        </Box>
        <Button icon={ACTION_ICONS.search} variant="secondary" isLoading={isPending} onClick={run}>
          Search
        </Button>
      </Box>
      {results && results.length === 0 && (
        <Text size="small" color="surface.text.gray.muted">
          {`Nothing matches “${q.trim()}”.`}
        </Text>
      )}
      {results && results.length > 0 && (
        <Box display="flex" flexDirection="column" gap="spacing.2" maxHeight="240px" overflowY="auto">
          {results.map((r) => {
            const isSelected = selected?.id === r.id;
            return (
              <Box
                key={r.id}
                display="flex"
                alignItems="center"
                justifyContent="space-between"
                gap="spacing.3"
                padding="spacing.3"
                borderWidth="thin"
                borderColor={isSelected ? "surface.border.primary.normal" : "surface.border.gray.muted"}
                borderRadius="medium"
              >
                <Box display="flex" flexDirection="column" gap="spacing.1" flex="1" minWidth="0px">
                  <Text weight="semibold">{r.name}</Text>
                  {r.detail && (
                    <Text size="small" color="surface.text.gray.muted">
                      {r.detail}
                    </Text>
                  )}
                </Box>
                <Button
                  size="small"
                  variant={isSelected ? "primary" : "secondary"}
                  icon={isSelected ? ACTION_ICONS.accept : undefined}
                  onClick={() => onPick(r)}
                  accessibilityLabel={isSelected ? `${r.name} is picked` : `Pick ${r.name}`}
                >
                  {isSelected ? "Picked" : "Pick"}
                </Button>
              </Box>
            );
          })}
        </Box>
      )}
    </Box>
  );
}

/** A local calendar day as YYYY-MM-DD (what the person picked, no time-zone shift). */
export function localDateToIso(date: Date | null): string | null {
  if (!date) return null;
  const pad = (n: number) => String(n).padStart(2, "0");
  return `${date.getFullYear()}-${pad(date.getMonth() + 1)}-${pad(date.getDate())}`;
}
