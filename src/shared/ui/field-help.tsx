"use client";

import {
  Box,
  HelpCircleIcon,
  IconButton,
  Popover,
  Text,
} from "@razorpay/blade/components";

export type FieldHelpContent = {
  title: string;
  intro?: string;
  items: ReadonlyArray<{ label: string; hint: string }>;
};

/**
 * A small "?" next to a field label. Hover, focus or click shows what each
 * value means (name in bold, then one line). Used where a field's choices
 * need explaining, e.g. Buying role.
 */
export function FieldHelp({ field, help }: { field: string; help: FieldHelpContent }) {
  return (
    <Popover
      openInteraction="hover"
      placement="top"
      title={help.title}
      maxWidth="360px"
      content={
        <Box display="flex" flexDirection="column" gap="spacing.3">
          {help.intro && (
            <Text size="small" color="surface.text.gray.muted">
              {help.intro}
            </Text>
          )}
          {help.items.map((i) => (
            <Text key={i.label} size="small">
              <Text as="span" size="small" weight="semibold">{`${i.label}: `}</Text>
              {i.hint}
            </Text>
          ))}
        </Box>
      }
    >
      <IconButton icon={HelpCircleIcon} size="small" accessibilityLabel={`What does ${field} mean?`} onClick={() => {}} />
    </Popover>
  );
}

/** A field label with its "?" (for inputs whose own label can't hold an icon). */
export function LabelWithHelp({ label, help }: { label: string; help: FieldHelpContent }) {
  return (
    <Box display="flex" alignItems="center" gap="spacing.2">
      <Text size="small" weight="semibold" color="surface.text.gray.subtle">
        {label}
      </Text>
      <FieldHelp field={label.replace(/ \(optional\)$/, "")} help={help} />
    </Box>
  );
}
