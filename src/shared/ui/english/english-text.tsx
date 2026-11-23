"use client";

import type { ReactNode } from "react";
import { Button, kitStyles as k } from "@/shared/kit";
import { languageName, useEnglish, type EnglishState } from "./use-english";

/**
 * Owner decision 29 (23 Nov 2026): every text that is not English is shown in English, translated in the browser
 * by Chrome's built-in Translator (see `chrome-translator.ts`) and saved to the shared English cache. The original
 * words stay the proof and are shown under the English (owner, 18 Nov 2026: English first, the original below).
 * The only button left is the one-time language download Chrome asks a click for.
 */

/** "Translate to English" for a language pack not on this laptop yet: one click, then every text translates itself. */
function DownloadLanguage({ state }: { state: Extract<EnglishState, { kind: "needs_download" }> }) {
  return (
    <span className={k.stack} style={{ gap: "var(--s1)", minWidth: 0 }}>
      <span>
        <Button variant="text" disabled={state.downloading} aria-busy={state.downloading} onClick={() => void state.download()}>
          {state.downloading ? `Downloading ${languageName(state.language)}…` : "Translate to English"}
        </Button>
      </span>
      {state.error ? (
        <span role="alert" className={k.errorText}>
          {state.error}
        </span>
      ) : null}
    </span>
  );
}

/** English under a quote shown elsewhere in its original words (Signals drawer, account review). */
export function QuoteTranslate({ text, english }: { text: string; sourceItemId?: string | null; english?: string | null }) {
  const state = useEnglish(text, english);
  if (state.kind === "known") {
    return (
      <span className={k.small}>
        <b>In English:</b> {state.english}
      </span>
    );
  }
  return state.kind === "needs_download" ? <DownloadLanguage state={state} /> : null;
}

/**
 * A quote or snippet in English first: the English is the main text, marked as a machine translation (never the
 * proof), and the original sits under it after "Original:". `original` lets a caller pass the original already
 * styled (e.g. with the values in bold); `text` is what is translated and compared.
 */
export function QuoteText({
  text,
  english,
  original,
  quoted = true,
  languageHint,
}: {
  text: string;
  english?: string | null;
  sourceItemId?: string | null;
  original?: ReactNode;
  /** Wrap the words in quotation marks (quotes); false for titles and snippets. */
  quoted?: boolean;
  /** The page's language tag, when known (helps short texts). */
  languageHint?: string | null;
}) {
  const state = useEnglish(text, english, { languageHint });
  const q = (s: ReactNode) => (quoted ? <>“{s}”</> : s);
  if (state.kind === "known") {
    return (
      <span className={k.stack} style={{ gap: 4, minWidth: 0 }}>
        <span style={{ overflowWrap: "anywhere" }}>
          <span className={k.ai} aria-label="Machine translation" title="Machine translation for reading; the original words are the proof">
            AI
          </span>{" "}
          {q(state.english)}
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
      {state.kind === "needs_download" ? <DownloadLanguage state={state} /> : null}
    </span>
  );
}

/**
 * A short text inside a line (a job title, a name, an event or tender title) in English. The original is kept as
 * the hover text, so lists stay one line per row. Shows the text as it is while translating, when it is English,
 * or in a browser without a built-in translator.
 */
export function EnglishText({
  text,
  english,
  languageHint,
  showOriginal = false,
}: {
  text: string | null | undefined;
  english?: string | null;
  languageHint?: string | null;
  /** Also show the original, small, after the English (a record's own title); lists keep it in the tooltip. */
  showOriginal?: boolean;
}) {
  const state = useEnglish(text, english, { languageHint });
  if (!text) return null;
  if (state.kind !== "known") return <>{text}</>;
  return (
    <span title={`Original: ${text}`}>
      {state.english}
      {showOriginal ? <span className={k.small}> ({text})</span> : null}
    </span>
  );
}
