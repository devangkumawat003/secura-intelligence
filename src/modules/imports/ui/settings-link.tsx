"use client";

import { Badge, Box, Button, Text } from "@razorpay/blade/components";
import { useRouter } from "next/navigation";
import { ACTION_ICONS } from "@/shared/ui/action-icons";
import { SETTINGS_WORDS as S } from "@/shared/ui/words";

function ImportRow({ title, format, hint, action, href, first }: { title: string; format: string; hint: string; action: string; href: string; first: boolean }) {
  const router = useRouter();
  return (
    <Box
      display="flex"
      alignItems="center"
      justifyContent="space-between"
      gap="spacing.4"
      flexWrap="wrap"
      padding="spacing.5"
      borderTopWidth={first ? undefined : "thin"}
      borderTopColor="surface.border.gray.muted"
    >
      <Box display="flex" flexDirection="column" gap="spacing.1" minWidth="0px">
        <Box display="flex" alignItems="center" gap="spacing.2">
          <Text size="medium" weight="semibold">
            {title}
          </Text>
          <Badge size="small" color="neutral">
            {format}
          </Badge>
        </Box>
        <Text size="small" color="surface.text.gray.muted">
          {hint}
        </Text>
      </Box>
      <Button icon={ACTION_ICONS.upload} size="small" variant="secondary" onClick={() => router.push(href)}>
        {action}
      </Button>
    </Box>
  );
}

/** Settings › Imports: one row per import type with its button. */
export function ImportsSettingsList() {
  return (
    <Box display="flex" flexDirection="column" borderWidth="thin" borderColor="surface.border.gray.muted" borderRadius="medium">
      <ImportRow {...S.importAccounts} href="/imports/universe" first />
      <ImportRow {...S.importResearch} href="/imports/research" first={false} />
    </Box>
  );
}
