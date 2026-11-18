import type { ComponentProps, ReactNode } from "react";
import s from "./kit.module.css";

/** Labelled form controls (server-friendly). Every control is at least 44px tall. */

export function Field({ label, hint, children, error }: { label: string; hint?: ReactNode; children: ReactNode; error?: string }) {
  return (
    <label className={s.field}>
      <span className={s.small}>{label}</span>
      {children}
      {hint ? <span className={s.small}>{hint}</span> : null}
      {error ? <span className={s.errorText}>{error}</span> : null}
    </label>
  );
}

export function Input(props: ComponentProps<"input">) {
  return <input {...props} className={`${s.control} ${props.className ?? ""}`} />;
}

export function TextArea(props: ComponentProps<"textarea">) {
  return <textarea {...props} className={`${s.control} ${props.className ?? ""}`} />;
}

export function Select({
  options,
  placeholder,
  ...props
}: ComponentProps<"select"> & { options: Array<{ value: string; label: string }>; placeholder?: string }) {
  return (
    <select {...props} className={`${s.control} ${props.className ?? ""}`}>
      {placeholder !== undefined ? <option value="">{placeholder}</option> : null}
      {options.map((o) => (
        <option key={o.value} value={o.value}>
          {o.label}
        </option>
      ))}
    </select>
  );
}

export function Checkbox({ label, ...props }: ComponentProps<"input"> & { label: ReactNode }) {
  return (
    <label className={s.row} style={{ minHeight: "var(--control)", gap: "var(--s2)" }}>
      <input type="checkbox" {...props} style={{ width: 16, height: 16, accentColor: "var(--ink)" }} />
      <span>{label}</span>
    </label>
  );
}
