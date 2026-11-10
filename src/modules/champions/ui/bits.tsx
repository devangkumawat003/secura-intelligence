"use client";

import {
  ActionList,
  ActionListItem,
  Badge,
  Box,
  Dropdown,
  DropdownOverlay,
  SelectInput,
  Tooltip,
  TooltipInteractiveWrapper,
} from "@razorpay/blade/components";
import { LabelWithHelp, type FieldHelpContent } from "@/shared/ui/field-help";
import { BUYING_ROLE_WORDS, CHAMPION_STATUS_WORDS, PROGRAM_ROLE_WORDS } from "@/shared/ui/words";
import { BUYING_ROLES, CHAMPION_ROLES, type BuyingRole, type ChampionRole, type ChampionStatus } from "../rules/vocab";

const STATUS_COLOR = {
  candidate: "information",
  engaged: "notice",
  champion: "positive",
  lost: "neutral",
} as const satisfies Record<ChampionStatus, "information" | "notice" | "positive" | "neutral">;

/** Champion status in plain words; the one-line meaning sits in a tooltip. */
export function ChampionStatusBadge({ status, size = "small" }: { status: ChampionStatus; size?: "xsmall" | "small" | "medium" }) {
  const words = CHAMPION_STATUS_WORDS[status];
  return (
    <Tooltip content={words.hint}>
      <TooltipInteractiveWrapper>
        <Badge color={STATUS_COLOR[status]} size={size}>
          {words.label}
        </Badge>
      </TooltipInteractiveWrapper>
    </Tooltip>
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
  return (
    <Box width="100%" display="flex" flexDirection="column" gap="spacing.2">
      {help && <LabelWithHelp label={label} help={help} />}
      <Dropdown selectionType="single">
        <SelectInput
          {...(help ? { accessibilityLabel: label } : { label })}
          value={value ?? NONE}
          onChange={({ values }) => {
            const v = values[0];
            onChange(!v || v === NONE ? null : v);
          }}
        />
        <DropdownOverlay>
          <ActionList>
            {[{ value: NONE, title: noneLabel, description: undefined }, ...options].map((o) => (
              <ActionListItem key={o.value} title={o.title} value={o.value} description={o.description} />
            ))}
          </ActionList>
        </DropdownOverlay>
      </Dropdown>
    </Box>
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
