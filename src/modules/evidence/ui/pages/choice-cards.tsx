"use client";

import type { CSSProperties } from "react";
import k from "@/shared/kit/kit.module.css";
import e from "../evidence.module.css";

export type Choice<V extends string> = { value: V; label: string; hint?: string };

/**
 * Large radio cards: one question, a few answers, each with a short hint.
 * Native radios underneath, so the keyboard and form submission just work
 * (the checked value is sent as `name`).
 */
export function ChoiceCards<V extends string>({
  name,
  legend,
  value,
  options,
  onChange,
  errorText,
  columns = 3,
}: {
  name: string;
  legend: string;
  value: V | null;
  options: readonly Choice<V>[];
  onChange: (value: V) => void;
  errorText?: string;
  columns?: number;
}) {
  return (
    <fieldset className={e.fieldset}>
      <legend className={e.legend}>{legend}</legend>
      <div className={e.choiceGrid} style={{ "--cols": columns } as CSSProperties}>
        {options.map((o) => (
          <label key={o.value} className={e.choice}>
            <input type="radio" name={name} value={o.value} checked={value === o.value} onChange={() => onChange(o.value)} />
            <span className={k.stack} style={{ gap: 2 }}>
              <span style={{ fontWeight: 600 }}>{o.label}</span>
              {o.hint ? <span className={k.small}>{o.hint}</span> : null}
            </span>
          </label>
        ))}
      </div>
      {errorText ? (
        <p className={k.errorText} style={{ marginTop: "var(--s2)" }}>
          {errorText}
        </p>
      ) : null}
    </fieldset>
  );
}
