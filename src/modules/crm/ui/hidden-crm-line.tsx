"use client";

import { Box, Text } from "@razorpay/blade/components";
import { AppLink } from "@/shared/ui/app-link";
import { CRM_SYSTEM_WORDS, type CrmSystem } from "../rules/vocab";

/**
 * "N hidden because they are in FlytForce · Show" (S-local-15). Every list
 * that hides CRM-linked agencies says so, so nothing disappears silently.
 * When the list is showing them, it offers Hide instead.
 */
export function HiddenCrmLine({
  count,
  systems,
  showing,
  showHref,
  hideHref,
  noun = "agencies",
}: {
  count: number;
  systems: readonly CrmSystem[];
  showing: boolean;
  showHref: string;
  hideHref: string;
  noun?: string;
}) {
  const names = systems.map((s) => CRM_SYSTEM_WORDS[s]).join(" or ");
  if (showing) {
    if (systems.length === 0) return null;
    return (
      <Box display="flex" gap="spacing.2" alignItems="center" flexWrap="wrap">
        <Text size="small" color="surface.text.gray.muted">
          {`Showing ${noun} that are in ${names}.`}
        </Text>
        <AppLink href={hideHref} size="small">
          Hide them
        </AppLink>
      </Box>
    );
  }
  if (count === 0) return null;
  return (
    <Box display="flex" gap="spacing.2" alignItems="center" flexWrap="wrap">
      <Text size="small" color="surface.text.gray.muted">
        {`${count.toLocaleString("en-GB")} hidden because they are in ${names}.`}
      </Text>
      <AppLink href={showHref} size="small">
        Show
      </AppLink>
    </Box>
  );
}
