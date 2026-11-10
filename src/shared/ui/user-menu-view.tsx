"use client";

import { Box, Button, LogOutIcon, Text } from "@razorpay/blade/components";

export function UserMenuView({
  email,
  signOutAction,
}: {
  email: string | null;
  signOutAction: () => Promise<void>;
}) {
  return (
    <Box display="flex" alignItems="center" gap="spacing.4">
      <Box display={{ base: "none", s: "block" }}>
        <Text size="small" color="surface.text.gray.muted" truncateAfterLines={1}>
          {email ?? ""}
        </Text>
      </Box>
      <form action={signOutAction}>
        <Button type="submit" variant="tertiary" size="small" icon={LogOutIcon}>
          Sign out
        </Button>
      </form>
    </Box>
  );
}
