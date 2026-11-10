"use client";

import { Box, Text, useTheme } from "@razorpay/blade/components";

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
  const { theme } = useTheme();
  return (
    <fieldset style={{ border: 0, margin: 0, padding: 0, minWidth: 0 }}>
      <legend style={{ padding: 0, marginBottom: theme.spacing[3] }}>
        <Text weight="semibold">{legend}</Text>
      </legend>
      <Box display="grid" gridTemplateColumns={{ base: "1fr", m: `repeat(${columns}, minmax(0, 1fr))` }} gap="spacing.3">
        {options.map((o) => {
          const checked = value === o.value;
          return (
            <label
              key={o.value}
              style={{
                display: "flex",
                gap: theme.spacing[3],
                alignItems: "flex-start",
                cursor: "pointer",
                padding: theme.spacing[4],
                borderRadius: theme.border.radius.medium,
                borderStyle: "solid",
                borderWidth: checked ? theme.border.width.thick : theme.border.width.thin,
                borderColor: checked ? theme.colors.surface.border.primary.normal : theme.colors.surface.border.gray.muted,
                backgroundColor: checked ? theme.colors.surface.background.primary.subtle : "transparent",
              }}
            >
              <input
                type="radio"
                name={name}
                value={o.value}
                checked={checked}
                onChange={() => onChange(o.value)}
                style={{ marginTop: 3, accentColor: theme.colors.surface.border.primary.normal }}
              />
              <Box display="flex" flexDirection="column" gap="spacing.1">
                <Text weight="semibold">{o.label}</Text>
                {o.hint && (
                  <Text size="small" color="surface.text.gray.muted">
                    {o.hint}
                  </Text>
                )}
              </Box>
            </label>
          );
        })}
      </Box>
      {errorText && (
        <Box marginTop="spacing.2">
          <Text size="small" color="feedback.text.negative.intense">
            {errorText}
          </Text>
        </Box>
      )}
    </fieldset>
  );
}
