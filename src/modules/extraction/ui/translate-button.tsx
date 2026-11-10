"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Alert, Box, Button, Text } from "@razorpay/blade/components";
import { translatePageAction } from "../server/actions";
import type { AiActionResult } from "../server/types";
import { ACTION_ICONS } from "@/shared/ui/action-icons";

/** "Translate to English" on a saved page that is not in English: one cached translation per page, shown beside the original. */
export function TranslateButton({ itemId, hasTranslation, size = "small" }: { itemId: string; hasTranslation: boolean; size?: "xsmall" | "small" | "medium" }) {
  const [isPending, start] = useTransition();
  const [result, setResult] = useState<AiActionResult | null>(null);
  const router = useRouter();
  if (hasTranslation) return null;
  return (
    <Box display="flex" flexDirection="column" gap="spacing.2" minWidth="0px">
      <Box>
        <Button
          icon={ACTION_ICONS.translate}
          size={size}
          variant="secondary"
          isLoading={isPending}
          onClick={() => {
            setResult(null);
            start(async () => {
              const r = await translatePageAction({ itemId });
              setResult(r);
              if (r.ok) router.refresh();
            });
          }}
        >
          Translate to English
        </Button>
      </Box>
      {isPending && (
        <Text size="xsmall" color="surface.text.gray.muted">
          Translating the saved text. Long pages take a minute.
        </Text>
      )}
      {result && !result.ok && <Alert color="negative" emphasis="subtle" isFullWidth isDismissible={false} description={result.message} />}
    </Box>
  );
}
