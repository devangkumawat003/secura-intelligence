"use client";

import { useId, useState, useTransition, type ReactNode } from "react";
import { Banner, Button } from "@/shared/kit";
import k from "@/shared/kit/kit.module.css";
import type { ResolveActionResult } from "../../server/resolve/types";
import e from "../evidence.module.css";

const NONE = "__none__";

/** Controlled single select. `allowNone` adds a "Not set" option mapped to null. */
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
  const id = useId();
  const all = allowNone ? [{ value: NONE, title: noneLabel }, ...options] : options;
  return (
    <label className={k.field} htmlFor={id}>
      <span className={k.small}>{isRequired ? `${label} (required)` : label}</span>
      <select
        id={id}
        className={k.control}
        value={value ?? (allowNone ? NONE : "")}
        required={isRequired}
        onChange={(ev) => {
          const v = ev.target.value;
          onChange(!v || v === NONE ? null : (v as V));
        }}
      >
        {!allowNone && value === null ? <option value="">Choose…</option> : null}
        {all.map((o) => (
          <option key={o.value} value={o.value}>
            {o.title}
          </option>
        ))}
      </select>
      {helpText ? <span className={k.small}>{helpText}</span> : null}
    </label>
  );
}

/** Inline action result (no toast, docs/design.md §6.5). */
export function ResultAlert({ result, onDismiss }: { result: ResolveActionResult | null; onDismiss?: () => void }) {
  if (!result) return null;
  return (
    <div role={result.ok ? "status" : "alert"}>
      <Banner>
        <div className={e.actions} style={{ justifyContent: "space-between" }}>
          <span className={result.ok ? undefined : k.errorText}>{result.message}</span>
          {onDismiss ? (
            <Button variant="text" onClick={onDismiss}>
              Dismiss
            </Button>
          ) : null}
        </div>
      </Banner>
    </div>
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
  const id = useId();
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
    <div className={k.stack} style={{ gap: "var(--s3)" }}>
      <div className={e.actions} style={{ alignItems: "flex-end" }}>
        <label className={k.field} htmlFor={id} style={{ flex: "1 1 200px" }}>
          <span className={k.small}>{label}</span>
          <input
            id={id}
            className={k.control}
            type="search"
            placeholder={placeholder}
            value={q}
            onChange={(ev) => setQ(ev.target.value)}
            onKeyDown={(ev) => {
              if (ev.key === "Enter") {
                ev.preventDefault();
                run();
              }
            }}
            aria-invalid={Boolean(error)}
          />
          {error ? <span className={k.errorText}>{error}</span> : null}
        </label>
        <Button onClick={run} disabled={isPending} aria-busy={isPending}>
          Search
        </Button>
      </div>
      {results && results.length === 0 ? <span className={k.muted}>Nothing matches “{q.trim()}”.</span> : null}
      {results && results.length > 0 ? (
        <div className={k.stack} style={{ gap: "var(--s2)" }}>
          {results.map((r) => (
            <div key={r.id} className={e.resultRow}>
              <div className={k.stack} style={{ gap: 2, flex: 1, minWidth: 0 }}>
                <b style={{ overflowWrap: "anywhere" }}>{r.name}</b>
                {r.detail ? <span className={k.small}>{r.detail}</span> : null}
                {renderExtra?.(r)}
              </div>
              {!renderExtra ? <Button onClick={() => onPick(r)}>{actionText}</Button> : null}
            </div>
          ))}
        </div>
      ) : null}
    </div>
  );
}

/** "More details": optional fields kept out of the way until asked for. */
export function MoreDetails({ children, label = "More details" }: { children: ReactNode; label?: string }) {
  const [open, setOpen] = useState(false);
  return (
    <div className={k.stack} style={{ gap: "var(--s3)" }}>
      <div>
        <Button variant="text" aria-expanded={open} onClick={() => setOpen((v) => !v)}>
          {label}
        </Button>
      </div>
      {open && children}
    </div>
  );
}

/** Controlled labelled text input (kit Field look). `error` shows under it. */
export function TextField({
  label,
  value,
  onChange,
  placeholder,
  helpText,
  isRequired,
  error,
  maxLength,
  type = "text",
  name,
}: {
  label: string;
  value: string;
  onChange: (value: string) => void;
  placeholder?: string;
  helpText?: string;
  isRequired?: boolean;
  error?: string | null;
  maxLength?: number;
  type?: "text" | "email" | "url" | "date" | "number";
  name?: string;
}) {
  const id = useId();
  return (
    <label className={k.field} htmlFor={id}>
      <span className={k.small}>{isRequired ? `${label} (required)` : label}</span>
      <input
        id={id}
        name={name}
        className={k.control}
        type={type}
        value={value}
        placeholder={placeholder}
        maxLength={maxLength}
        required={isRequired}
        aria-invalid={Boolean(error)}
        onChange={(ev) => onChange(ev.target.value)}
      />
      {helpText ? <span className={k.small}>{helpText}</span> : null}
      {error ? <span className={k.errorText}>{error}</span> : null}
    </label>
  );
}
