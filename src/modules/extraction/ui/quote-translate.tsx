"use client";

import { useState, useTransition, type ReactNode } from "react";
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

/**
 * A quote or snippet in English first (owner, 18 Nov 2026: "everything that is not English is shown in English as
 * the visual hierarchy first, the original language below"). With an English version (stored, or fetched here on
 * click) the English is the main text, marked AI (a machine translation, never the proof), and the original sits
 * under it, muted, after "Original:". Without one, the original shows with "Translate to English".
 * `original` lets a caller pass the original already styled (e.g. with the values in bold); `text` is what is sent
 * for translation and compared.
 */
export function QuoteText({
  text,
  english,
  sourceItemId,
  original,
  quoted = true,
}: {
  text: string;
  english?: string | null;
  sourceItemId?: string | null;
  original?: ReactNode;
  /** Wrap the words in quotation marks (quotes); false for titles and snippets. */
  quoted?: boolean;
}) {
  const [pending, start] = useTransition();
  const [result, setResult] = useState<{ ok: true; text: string } | { ok: false; message: string } | null>(null);
  const known = english?.trim() && english.trim() !== text.trim() ? english.trim() : null;
  const shown = known ?? (result?.ok ? result.text.trim() : null);
  const q = (s: ReactNode) => (quoted ? <>“{s}”</> : s);
  if (shown) {
    return (
      <span className={k.stack} style={{ gap: 4, minWidth: 0 }}>
        <span style={{ overflowWrap: "anywhere" }}>
          <span className={k.ai} aria-label="Translated by AI" title="Machine translation for reading; the original words are the proof">
            AI
          </span>{" "}
          {q(shown)}
        </span>
        <span className={k.small} style={{ overflowWrap: "anywhere" }}>
          <b>Original:</b> {q(original ?? text)}
        </span>
      </span>
    );
  }
  return (
    <span className={k.stack} style={{ gap: "var(--s1)", minWidth: 0 }}>
      <span style={{ overflowWrap: "anywhere" }}>{q(original ?? text)}</span>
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
