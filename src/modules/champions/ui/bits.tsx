"use client";

import { useId } from "react";
import k from "@/shared/kit/kit.module.css";
import { LabelWithHelp, type FieldHelpContent } from "@/shared/ui/field-help";
import { BUYING_ROLE_WORDS, CHAMPION_STATUS_WORDS, PROGRAM_ROLE_WORDS } from "@/shared/ui/words";
import { BUYING_ROLES, CHAMPION_ROLES, type BuyingRole, type ChampionRole, type ChampionStatus } from "../rules/vocab";

/** Champion status in plain words; the one-line meaning sits in a tooltip. */
export function ChampionStatusBadge({ status }: { status: ChampionStatus; size?: "xsmall" | "small" | "medium" }) {
  const words = CHAMPION_STATUS_WORDS[status];
  return (
    <span title={words.hint} style={{ fontWeight: 500 }}>
      {words.label}
    </span>
  );
}

export const programRoleText = (r: ChampionRole | null) => (r ? PROGRAM_ROLE_WORDS[r] : "Not set");
export const buyingRoleText = (r: BuyingRole | null) => (r ? BUYING_ROLE_WORDS[r].label : "Not set");

const NONE = "none";

/** A single-choice select with a "Not set" option. */
export function Choice({
  label,
  value,
  options,
  onChange,
  noneLabel = "Not set",
  help,
}: {
  label: string;
  value: string | null;
  options: { value: string; title: string; description?: string }[];
  onChange: (value: string | null) => void;
  noneLabel?: string;
  /** Adds a "?" next to the label that explains each choice. */
  help?: FieldHelpContent;
}) {
  const id = useId();
  return (
    <div className={k.field} style={{ width: "100%" }}>
      {help ? (
        <LabelWithHelp label={label} help={help} />
      ) : (
        <label htmlFor={id} className={k.small}>
          {label}
        </label>
      )}
      <select
        id={id}
        className={k.control}
        aria-label={help ? label : undefined}
        value={value ?? NONE}
        onChange={(e) => onChange(!e.target.value || e.target.value === NONE ? null : e.target.value)}
      >
        {[{ value: NONE, title: noneLabel }, ...options].map((o) => (
          <option key={o.value} value={o.value}>
            {o.title}
          </option>
        ))}
      </select>
    </div>
  );
}

export const PROGRAM_ROLE_OPTIONS = CHAMPION_ROLES.map((r) => ({ value: r, title: PROGRAM_ROLE_WORDS[r] }));
export const BUYING_ROLE_OPTIONS = BUYING_ROLES.map((r) => ({
  value: r,
  title: BUYING_ROLE_WORDS[r].label,
  description: BUYING_ROLE_WORDS[r].hint,
}));

export const asProgramRole = (v: string | null): ChampionRole | null =>
  (CHAMPION_ROLES as readonly string[]).includes(v ?? "") ? (v as ChampionRole) : null;
export const asBuyingRole = (v: string | null): BuyingRole | null =>
  (BUYING_ROLES as readonly string[]).includes(v ?? "") ? (v as BuyingRole) : null;
