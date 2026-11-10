"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Alert, Box, Button, Text } from "@razorpay/blade/components";
import { readPageWithAiAction } from "../server/actions";
import type { AiActionResult } from "../server/types";
import { ACTION_ICONS } from "@/shared/ui/action-icons";

/**
 * "Read with AI" on a saved page (P10a): the page reader proposes answers
 * for the agency review screen, then the second reader checks them. The
 * manual twin is marking names and facts on the same page (FR-AIC-1).
 */
export function ReadWithAiButton({ itemId, size = "small" }: { itemId: string; size?: "xsmall" | "small" | "medium" }) {
  const [isPending, start] = useTransition();
  const [result, setResult] = useState<AiActionResult | null>(null);
  const router = useRouter();
  return (
    <Box display="flex" flexDirection="column" gap="spacing.2" minWidth="0px">
      <Box>
        <Button
          size={size}
          variant="secondary"
          icon={ACTION_ICONS.ai}
          isLoading={isPending}
          onClick={() => {
            setResult(null);
            start(async () => {
              const r = await readPageWithAiAction({ itemId });
              setResult(r);
              if (r.ok) router.refresh();
            });
          }}
        >
          Read with AI
        </Button>
      </Box>
      {isPending && (
        <Text size="xsmall" color="surface.text.gray.muted">
          Reading the page and checking every answer against it. This takes up to a minute.
        </Text>
      )}
      {result && <Alert color={result.ok ? "positive" : "negative"} emphasis="subtle" isFullWidth isDismissible={false} description={result.message} />}
    </Box>
  );
}
