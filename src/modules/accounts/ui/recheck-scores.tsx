"use client";

import { useState, useTransition } from "react";
import { Button, Stack, kitStyles as k } from "@/shared/kit";
import { DoneCard } from "@/shared/ui/done-card";
import { SETTINGS_WORDS } from "@/shared/ui/words";
import { recheckAllScoresAction } from "../server/score-actions";

/** Settings › Scores: re-check every account's Fit + Intent score. */
export function RecheckAllScores() {
  const [isPending, start] = useTransition();
  const [error, setError] = useState<string | null>(null);
  const [done, setDone] = useState<string | null>(null);
  return (
    <Stack gap={4}>
      <p>{SETTINGS_WORDS.scoringHint}</p>
      <p className={k.muted}>{SETTINGS_WORDS.tiers}</p>
      <div>
        <Button
          disabled={isPending}
          aria-busy={isPending}
          onClick={() => {
            setError(null);
            start(async () => {
              const r = await recheckAllScoresAction();
              if (r.ok) setDone(r.message);
              else setError(r.message);
            });
          }}
        >
          {SETTINGS_WORDS.recalculate}
        </Button>
      </div>
      {error ? (
        <p role="alert" className={k.errorText}>
          {error}
        </p>
      ) : null}
      {done ? <DoneCard message={done} onGone={() => setDone(null)} /> : null}
    </Stack>
  );
}
