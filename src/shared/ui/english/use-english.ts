"use client";

import { useCallback, useEffect, useState } from "react";
import { downloadLanguages, onLanguagesChanged, toEnglish, type EnglishResult } from "./chrome-translator";

export type EnglishState =
  | { kind: "known"; english: string }
  | { kind: "english" }
  | { kind: "working" }
  | { kind: "needs_download"; language: string; download: () => Promise<void>; downloading: boolean; error: string | null }
  | { kind: "unsupported" };

/**
 * English for one text on screen (owner decision 29). A stored English (`known`: a person's translation, or the
 * shared cache read by the server) wins; otherwise Chrome translates it in the browser and the result is saved.
 */
export function useEnglish(text: string | null | undefined, known?: string | null, opts: { languageHint?: string | null } = {}): EnglishState {
  const stored = known?.trim() && text && known.trim() !== text.trim() ? known.trim() : null;
  // Kept with the text it belongs to, so a row that gets a new text never shows the old text's English.
  const [held, setHeld] = useState<{ text: string; result: EnglishResult } | null>(null);
  const [tick, setTick] = useState(0);
  const [downloading, setDownloading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const hint = opts.languageHint ?? null;

  useEffect(() => onLanguagesChanged(() => setTick((t) => t + 1)), []);
  useEffect(() => {
    if (stored || !text?.trim()) return;
    let live = true;
    void toEnglish(text, { languageHint: hint }).then((r) => {
      if (live) setHeld({ text, result: r });
    });
    return () => {
      live = false;
    };
  }, [text, stored, hint, tick]);

  const result = held && held.text === text ? held.result : null;
  const download = useCallback(async () => {
    if (result?.status !== "needs_download") return;
    setDownloading(true);
    setError(null);
    const r = await downloadLanguages([result.language]);
    setDownloading(false);
    if (!r.ok) setError(r.message ?? "Chrome could not download this language.");
  }, [result]);

  if (stored) return { kind: "known", english: stored };
  if (!text?.trim()) return { kind: "english" };
  if (!result) return { kind: "working" };
  if (result.status === "translated") return { kind: "known", english: result.english };
  if (result.status === "english") return { kind: "english" };
  if (result.status === "needs_download") return { kind: "needs_download", language: result.language, download, downloading, error };
  return { kind: "unsupported" };
}

const LANGUAGE_NAMES = typeof Intl !== "undefined" && "DisplayNames" in Intl ? new Intl.DisplayNames(["en"], { type: "language" }) : null;

/** "French", "Norwegian Bokmål" … for a language code. */
export function languageName(code: string): string {
  try {
    return LANGUAGE_NAMES?.of(code) ?? code;
  } catch {
    return code;
  }
}
