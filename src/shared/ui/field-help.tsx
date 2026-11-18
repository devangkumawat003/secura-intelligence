import k from "@/shared/kit/kit.module.css";
import s from "./ui.module.css";

export type FieldHelpContent = {
  title: string;
  intro?: string;
  items: ReadonlyArray<{ label: string; hint: string }>;
};

/**
 * A small "?" next to a field label. Click (or Enter) shows what each value
 * means (name in bold, then one line). Used where a field's choices need
 * explaining, e.g. Buying role. V7 kit: a native disclosure, no JS.
 */
export function FieldHelp({ field, help }: { field: string; help: FieldHelpContent }) {
  return (
    <details className={s.help}>
      <summary aria-label={`What does ${field} mean?`} title={help.title}>
        <span className={k.help} style={{ margin: 0, width: "auto", height: "auto" }} aria-hidden="true">
          ?
        </span>
      </summary>
      <div className={s.helpPanel} role="note">
        <b>{help.title}</b>
        {help.intro ? <span className={k.muted}>{help.intro}</span> : null}
        {help.items.map((i) => (
          <span key={i.label}>
            <b>{`${i.label}: `}</b>
            {i.hint}
          </span>
        ))}
      </div>
    </details>
  );
}

/** A field label with its "?" (for inputs whose own label can't hold an icon). */
export function LabelWithHelp({ label, help }: { label: string; help: FieldHelpContent }) {
  return (
    <span style={{ display: "inline-flex", alignItems: "center", gap: 4 }}>
      <span className={k.small}>{label}</span>
      <FieldHelp field={label.replace(/ \(optional\)$/, "")} help={help} />
    </span>
  );
}
