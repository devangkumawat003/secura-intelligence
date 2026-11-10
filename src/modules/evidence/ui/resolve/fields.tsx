"use client";

import { useState, useTransition, type ReactNode } from "react";
import {
  ActionList,
  ActionListItem,
  Alert,
  Box,
  Button,
  Dropdown,
  DropdownOverlay,
  SearchIcon,
  SelectInput,
  Text,
  TextInput,
} from "@razorpay/blade/components";
import type { ResolveActionResult } from "../../server/resolve/types";
import { ACTION_ICONS } from "@/shared/ui/action-icons";

const NONE = "__none__";

/** Controlled single SelectInput. `allowNone` adds a "Not set" option mapped to null. */
export function SimpleSelect<V extends string>({
  label,
  value,
  options,
  onChange,
  allowNone,
  noneLabel = "Not set",
  helpText,
  isRequired,
}: {
  label: string;
  value: V | null;
  options: { value: V; title: string }[];
  onChange: (value: V | null) => void;
  allowNone?: boolean;
  noneLabel?: string;
  helpText?: string;
  isRequired?: boolean;
}) {
  const all = allowNone ? [{ value: NONE, title: noneLabel }, ...options] : options;
  return (
    <Dropdown selectionType="single">
      <SelectInput
        label={label}
        value={value ?? (allowNone ? NONE : "")}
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

/** Inline action result (no Toast, docs/design.md §6.5). */
export function ResultAlert({ result, onDismiss }: { result: ResolveActionResult | null; onDismiss?: () => void }) {
  if (!result) return null;
  return (
    <Alert
      color={result.ok ? "positive" : "negative"}
      emphasis="subtle"
      isFullWidth
      isDismissible={Boolean(onDismiss)}
      onDismiss={onDismiss}
      description={result.message}
    />
  );
}

/**
 * Search box + results list. `search` is a server action; each result gets
 * one action button (e.g. "Link" or "Use").
 */
export function RecordSearch<T extends { id: string; name: string; detail: string | null }>({
  label,
  placeholder,
  search,
  actionText,
  onPick,
  renderExtra,
  initialQuery = "",
}: {
  label: string;
  placeholder: string;
  search: (input: { q: string }) => Promise<T[]>;
  actionText: string;
  onPick: (option: T) => void;
  renderExtra?: (option: T) => ReactNode;
  initialQuery?: string;
}) {
  const [q, setQ] = useState(initialQuery);
  const [results, setResults] = useState<T[] | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [isPending, startTransition] = useTransition();

  // No <form>: this box also sits inside create forms (no nested forms).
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
          Nothing matches “{q.trim()}”.
        </Text>
      )}
      {results && results.length > 0 && (
        <Box display="flex" flexDirection="column" gap="spacing.2">
          {results.map((r) => (
            <Box
              key={r.id}
              display="flex"
              alignItems="center"
              justifyContent="space-between"
              gap="spacing.3"
              padding="spacing.3"
              borderWidth="thin"
              borderColor="surface.border.gray.muted"
              borderRadius="medium"
            >
              <Box display="flex" flexDirection="column" gap="spacing.1" flex="1">
                <Text weight="semibold">{r.name}</Text>
                {r.detail && (
                  <Text size="small" color="surface.text.gray.muted">
                    {r.detail}
                  </Text>
                )}
                {renderExtra?.(r)}
              </Box>
              {!renderExtra && (
                <Button icon={ACTION_ICONS.accept} size="small" variant="secondary" onClick={() => onPick(r)}>
                  {actionText}
                </Button>
              )}
            </Box>
          ))}
        </Box>
      )}
    </Box>
  );
}

/** "More details": optional fields kept out of the way until asked for. */
export function MoreDetails({ children, label = "More details" }: { children: ReactNode; label?: string }) {
  const [open, setOpen] = useState(false);
  return (
    <Box display="flex" flexDirection="column" gap="spacing.3">
      <Box>
        <Button
          size="small"
          variant="tertiary"
          icon={open ? ACTION_ICONS.collapse : ACTION_ICONS.expand}
          iconPosition="right"
          onClick={() => setOpen((v) => !v)}
        >
          {label}
        </Button>
      </Box>
      {open && children}
    </Box>
  );
}
