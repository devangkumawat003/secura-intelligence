"use client";

import { useId, useState, useTransition } from "react";
import { Button } from "@/shared/kit";
import k from "@/shared/kit/kit.module.css";
import type { SelectedText } from "@/shared/ui/text-selection-toolbar";
import { searchQuoteSubjects } from "../../server/write/actions";
import type { SubjectOption } from "../../server/write/types";
import c from "../claims.module.css";

/** The selected quote, read-only, with its prefix/suffix anchors muted around it. */
export function QuoteBlock({ quote }: { quote: SelectedText }) {
  return (
    <div className={c.quoteBox}>
      {quote.prefix && <span className={k.muted}>{`…${quote.prefix}`}</span>}
      <b>{quote.rawText}</b>
      {quote.suffix && <span className={k.muted}>{`${quote.suffix}…`}</span>}
    </div>
  );
}

/** One big answer card (label + hint) for a one-question step. */
export function BigChoice({ label, hint, onClick }: { label: string; hint?: string; onClick: () => void }) {
  return (
    <button type="button" onClick={onClick} className={c.bigChoice}>
      <b>{label}</b>
      {hint && <span className={k.small}>{hint}</span>}
    </button>
  );
}

/** Controlled single select with field-level error. */
export function FieldSelect<V extends string>({
  label,
  value,
  options,
  onChange,
  helpText,
  errorText,
  isRequired,
  placeholder,
  isDisabled,
}: {
  label: string;
  value: V | null;
  options: readonly { value: V; title: string; description?: string }[];
  onChange: (value: V | null) => void;
  helpText?: string;
  errorText?: string;
  isRequired?: boolean;
  placeholder?: string;
  isDisabled?: boolean;
}) {
  const id = useId();
  const known = value !== null && options.some((o) => o.value === value);
  return (
    <label className={k.field} htmlFor={id}>
      <span className={k.small}>
        {label}
        {isRequired ? " (required)" : ""}
      </span>
      <select
        id={id}
        className={k.control}
        value={known ? (value ?? "") : ""}
        disabled={isDisabled}
        aria-invalid={errorText ? true : undefined}
        onChange={(e) => onChange(e.target.value ? (e.target.value as V) : null)}
      >
        {known ? null : <option value="">{placeholder ?? "Choose…"}</option>}
        {options.map((o) => (
          <option key={o.value} value={o.value}>
            {o.description ? `${o.title} (${o.description})` : o.title}
          </option>
        ))}
      </select>
      {helpText ? <span className={k.small}>{helpText}</span> : null}
      {errorText ? <span className={k.errorText}>{errorText}</span> : null}
    </label>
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
    <div className={k.stack} style={{ gap: "var(--s3)" }}>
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
        <span className={errorText ? k.errorText : k.small}>
          {errorText ?? `No ${word} is matched on this page yet. Search for one below, or highlight the name first and match it.`}
        </span>
      )}
      <div className={c.searchRow}>
        <label className={k.field}>
          <span className={k.small}>{options.length > 0 ? `Not listed? Find the ${word}` : `Find the ${word}`}</span>
          <input
            className={k.control}
            type="search"
            placeholder="Name"
            value={q}
            aria-invalid={searchError ? true : undefined}
            onChange={(e) => setQ(e.target.value)}
            onKeyDown={(e) => {
              if (e.key === "Enter") {
                e.preventDefault();
                run();
              }
            }}
          />
          {searchError ? <span className={k.errorText}>{searchError}</span> : null}
        </label>
        <Button variant="secondary" disabled={isSearching} aria-busy={isSearching} onClick={run}>
          Search
        </Button>
      </div>
      {hits && hits.length === 0 && <span className={k.small}>{`No ${word} matches “${q.trim()}”.`}</span>}
      {hits && hits.length > 0 && (
        <div className={k.stack} style={{ gap: "var(--s2)" }}>
          {hits.map((h) => (
            <div key={h.id} className={c.hit}>
              <div style={{ minWidth: 0 }}>
                <b>{h.name}</b>
                {h.detail && <div className={k.small}>{h.detail}</div>}
              </div>
              <Button variant="text" onClick={() => pick(h)} aria-label={`Choose ${h.name}`}>
                Choose
              </Button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}

/** A labelled radio group (V7 kit choice rows). */
export function RadioList<V extends string>({
  label,
  value,
  options,
  onChange,
  errorText,
  isRequired,
  isDisabled,
  inline,
}: {
  label: string;
  value: V | null;
  options: readonly { value: V; label: string; help?: string }[];
  onChange: (value: V) => void;
  errorText?: string;
  isRequired?: boolean;
  isDisabled?: boolean;
  inline?: boolean;
}) {
  const name = useId();
  return (
    <fieldset className={inline ? c.radioRow : c.radioStack} disabled={isDisabled} aria-invalid={errorText ? true : undefined}>
      <legend>
        {label}
        {isRequired ? " (required)" : ""}
      </legend>
      {options.map((o) => (
        <label key={o.value} className={k.choice}>
          <input type="radio" name={name} value={o.value} checked={value === o.value} onChange={() => onChange(o.value)} />
          <span className={k.stack} style={{ gap: 2 }}>
            <span>{o.label}</span>
            {o.help ? <span className={k.small}>{o.help}</span> : null}
          </span>
        </label>
      ))}
      {errorText ? <span className={k.errorText}>{errorText}</span> : null}
    </fieldset>
  );
}
