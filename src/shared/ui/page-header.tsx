"use client";

import type { ReactNode } from "react";
import { Box, EmptyState, Heading, LayersIcon, Text } from "@razorpay/blade/components";
import { NAV_ITEMS } from "./nav";
import { EmptyStateIcon } from "./empty-state-icon";

export function PageHeader({
  title,
  description,
  actions,
}: {
  title: string;
  description?: string;
  actions?: ReactNode;
}) {
  return (
    <Box
      display="flex"
      alignItems="flex-start"
      justifyContent="space-between"
      gap="spacing.5"
      marginBottom="spacing.7"
    >
      <Box>
        <Heading as="h1" size="large">
          {title}
        </Heading>
        {description && (
          <Box marginTop="spacing.2" maxWidth="720px">
            <Text color="surface.text.gray.muted">{description}</Text>
          </Box>
        )}
      </Box>
      {actions}
    </Box>
  );
}

/** Shell page for a menu item whose content arrives in a later phase. */
export function PlaceholderPage({ href }: { href: string }) {
  const item = NAV_ITEMS.find((i) => i.href === href);
  if (!item) throw new Error(`No nav item for ${href}`);

  return (
    <>
      <PageHeader title={item.label} description={item.description} />
      <EmptyState
        asset={<EmptyStateIcon icon={LayersIcon} />}
        title="Nothing here yet"
        description={`This page is built in phase ${item.phase}.`}
      />
    </>
  );
}
