"use client";

import { useId } from "react";
import k from "@/shared/kit/kit.module.css";

/** One single-choice select (native, V7 kit), for forms and filters. */
export function SelectField({
  label,
  value,
  items,
  onChange,
  isDisabled,
  helpText,
}: {
  label: string;
  value: string;
  items: readonly { value: string; title: string }[];
  onChange: (value: string) => void;
  isDisabled?: boolean;
  helpText?: string;
}) {
  const id = useId();
  const known = items.some((i) => i.value === value);
  return (
    <label className={k.field} htmlFor={id}>
      <span className={k.small}>{label}</span>
      <select id={id} className={k.control} value={known ? value : ""} disabled={isDisabled} onChange={(e) => onChange(e.target.value)}>
        {known ? null : <option value="">Choose…</option>}
        {items.map((i) => (
          <option key={i.value} value={i.value}>
            {i.title}
          </option>
        ))}
      </select>
      {helpText ? <span className={k.small}>{helpText}</span> : null}
    </label>
  );
}
