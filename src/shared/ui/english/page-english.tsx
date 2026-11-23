"use client";

import { useEffect, useState } from "react";
import { kitStyles as k } from "@/shared/kit";
import { saveBrowserPageTranslationAction } from "./actions";
import { onLanguagesChanged, toEnglish } from "./chrome-translator";

export type PageEnglishState = { kind: "working" } | { kind: "done"; text: string } | { kind: "english" } | { kind: "waiting"; message: string };

/**
 * A saved page in English (owner decision 29): translated in the browser by Chrome the first time someone opens
 * it, then saved (`source_item_translation`) so it is there for everyone next time. The original stays the proof.
 */
export function usePageEnglish({ itemId, text, languageHint, enabled }: { itemId: string; text: string; languageHint?: string | null; enabled: boolean }): PageEnglishState {
  // The result is kept with the page and attempt it belongs to, so a new page shows "working" without a reset.
  const [result, setResult] = useState<{ key: string; state: PageEnglishState } | null>(null);
  const [tick, setTick] = useState(0);
  const key = `${itemId}:${tick}`;
  useEffect(() => onLanguagesChanged(() => setTick((t) => t + 1)), []);
  useEffect(() => {
    if (!enabled) return;
    let live = true;
    void toEnglish(text.slice(0, 60_000), { languageHint, save: false }).then(async (r) => {
      if (!live) return;
      const done = (state: PageEnglishState) => setResult({ key, state });
      if (r.status === "translated") {
        done({ kind: "done", text: r.english });
        await saveBrowserPageTranslationAction({ itemId, text: r.english });
      } else if (r.status === "english") done({ kind: "english" });
      else if (r.status === "needs_download") done({ kind: "waiting", message: "Download the language above to read this page in English." });
      else done({ kind: "waiting", message: "Open the app in Chrome to read this page in English." });
    });
    return () => {
      live = false;
    };
  }, [itemId, text, languageHint, enabled, key]);
  return result?.key === key ? result.state : { kind: "working" };
}

/** The status line while a page is being translated (the card shows the English when done). */
export function PageEnglishStatus({ state }: { state: PageEnglishState }) {
  if (state.kind === "working") return <span className={k.muted}>Translating the page into English…</span>;
  if (state.kind === "waiting") return <span className={k.muted}>{state.message}</span>;
  if (state.kind === "english") return <span className={k.muted}>This page is in English.</span>;
  return null;
}
