"use client";

import { useState, useTransition } from "react";
import { useRouter } from "next/navigation";
import { Button, kitStyles as k } from "@/shared/kit";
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
  const parts = [
    info.wordSort ? FEED_WORDS.wordSort[info.wordSort] : null,
    info.judgeScore !== null ? `AI hint: ${FEED_WORDS.judge[info.judgeScore as 0 | 1 | 2 | 3]}` : null,
    !info.readable ? FEED_WORDS.unreadable : null,
  ].filter(Boolean);
  return (
    <span className={k.small}>
      {`Found by ${info.feedName}${info.accountHint ? ` while looking for ${info.accountHint.name}` : ""}.`}
      {parts.length ? ` ${parts.join(", ")}` : ""}
    </span>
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
  if (done) return <span className={k.small}>{done}</span>;
  return (
    <div className={k.row} style={{ gap: "var(--s2)" }}>
      <Button variant="text" disabled={isPending} onClick={() => decide("watching")}>
        Save for later
      </Button>
      <Button variant="text" disabled={isPending} onClick={() => decide("dismissed")}>
        Dismiss
      </Button>
    </div>
  );
}
