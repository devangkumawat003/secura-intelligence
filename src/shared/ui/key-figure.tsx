"use client";

import type { ReactNode } from "react";
import { Box, Heading, Text } from "@razorpay/blade/components";

/**
 * One key-figure tile on a record masthead (Dock Radar pattern,
 * docs/design.md §6.2): small label, the value, an optional hint.
 */
export function KeyFigure({ label, value, hint }: { label: string; value: ReactNode; hint?: string }) {
  return (
    <Box
      display="flex"
      flexDirection="column"
      gap="spacing.2"
      padding="spacing.4"
      borderRadius="medium"
      borderWidth="thin"
      borderColor="surface.border.gray.muted"
      backgroundColor="surface.background.gray.intense"
      minWidth="140px"
      flex="1 1 140px"
    >
      <Text size="xsmall" weight="semibold" color="surface.text.gray.muted" textTransform="uppercase">
        {label}
      </Text>
      {typeof value === "string" || typeof value === "number" ? (
        <Heading as="span" size="medium">
          {String(value)}
        </Heading>
      ) : (
        <Box>{value}</Box>
      )}
      {hint && (
        <Text size="xsmall" color="surface.text.gray.muted">
          {hint}
        </Text>
      )}
    </Box>
  );
}
