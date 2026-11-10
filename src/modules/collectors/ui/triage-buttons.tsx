"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Badge, Box, Button, Text } from "@razorpay/blade/components";
import { ACTION_ICONS } from "@/shared/ui/action-icons";
import { FEED_WORDS } from "@/shared/ui/words";
import { triagePageAction } from "../server/actions";

/**
 * On a collected page's To do card: where it came from (feed + the agency it
 * was searching for, a hint), the word sort and relevance hint, and the
 * person's reversible Watch / Dismiss. Client-safe (no server imports beyond
 * the action), so the evidence module can place it.
 */
export type TriageInfo = {
  feedName: string;
  accountHint: { id: string; name: string } | null;
  wordSort: "relevant" | "maybe" | "noise" | null;
  judgeScore: number | null;
  judgeReason: string | null;
  readable: boolean;
  readableNote: string | null;
};

export function CollectedLine({ info }: { info: TriageInfo }) {
  return (
    <Box display="flex" alignItems="center" gap="spacing.2" flexWrap="wrap">
      <Text size="xsmall" color="surface.text.gray.muted">
        {`Found by ${info.feedName}${info.accountHint ? ` while looking for ${info.accountHint.name}` : ""}.`}
      </Text>
      {info.wordSort && <Badge size="xsmall" color={info.wordSort === "relevant" ? "positive" : "neutral"}>{FEED_WORDS.wordSort[info.wordSort]}</Badge>}
      {info.judgeScore !== null && (
        <Badge size="xsmall" color={info.judgeScore >= 2 ? "positive" : "neutral"}>{`AI hint: ${FEED_WORDS.judge[info.judgeScore as 0 | 1 | 2 | 3]}`}</Badge>
      )}
      {!info.readable && <Badge size="xsmall" color="notice">{FEED_WORDS.unreadable}</Badge>}
    </Box>
  );
}

export function TriageButtons({ itemId }: { itemId: string }) {
  const [isPending, start] = useTransition();
  const [done, setDone] = useState<string | null>(null);
  const router = useRouter();
  const decide = (status: "watching" | "dismissed") =>
    start(async () => {
      const r = await triagePageAction({ itemId, status });
      setDone(r.message);
      if (r.ok) router.refresh();
    });
  if (done) return <Text size="xsmall" color="surface.text.gray.muted">{done}</Text>;
  return (
    <Box display="flex" gap="spacing.2">
      <Button icon={ACTION_ICONS.later} size="xsmall" variant="tertiary" isDisabled={isPending} onClick={() => decide("watching")}>
        Save for later
      </Button>
      <Button icon={ACTION_ICONS.reject} size="xsmall" variant="tertiary" isDisabled={isPending} onClick={() => decide("dismissed")}>
        Dismiss
      </Button>
    </Box>
  );
}
