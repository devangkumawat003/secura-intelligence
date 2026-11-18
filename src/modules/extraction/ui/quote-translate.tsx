"use client";

import { useState, useTransition } from "react";
import { Button, kitStyles as k } from "@/shared/kit";
import { translateQuoteAction } from "../server/actions";

/**
 * "Translate" under a quote (Signals drawer, account review). Shows the English
 * for reading only; nothing is stored and the original words stay the proof.
 * Hidden when English is already known.
 */
export function QuoteTranslate({ text, sourceItemId, english }: { text: string; sourceItemId?: string | null; english?: string | null }) {
  const [pending, start] = useTransition();
  const [result, setResult] = useState<{ ok: true; text: string } | { ok: false; message: string } | null>(null);
  const known = english?.trim() && english.trim() !== text.trim() ? english : null;
  const shown = known ?? (result?.ok ? result.text : null);
  if (shown) {
    return (
      <span className={k.small}>
        <b>In English:</b> {shown}
      </span>
    );
  }
  return (
    <span className={k.stack} style={{ gap: "var(--s1)", minWidth: 0 }}>
      <span>
        <Button
          variant="text"
          disabled={pending}
          aria-busy={pending}
          onClick={() =>
            start(async () => {
              setResult(null);
              setResult(await translateQuoteAction({ text, sourceItemId: sourceItemId ?? null }));
            })
          }
        >
          {pending ? "Translating…" : "Translate to English"}
        </Button>
      </span>
      {result && !result.ok ? (
        <span role="alert" className={k.errorText}>
          {result.message}
        </span>
      ) : null}
    </span>
  );
}
