"use client";

import { useState, useSyncExternalStore } from "react";
import { Banner, Button, kitStyles as k } from "@/shared/kit";
import { downloadLanguages, languagesNeeded, languagesNeededOnServer, onLanguagesNeeded } from "./chrome-translator";
import { languageName } from "./use-english";

/**
 * Owner decision 29: Chrome translates every screen into English on this laptop, but each language pack downloads
 * once and Chrome needs one click for that. This bar lists the languages seen on screen that are not downloaded
 * yet and downloads them all with one click; after that it never shows for them again.
 */
export function LanguageDownloadBar() {
  const langs = useSyncExternalStore(onLanguagesNeeded, languagesNeeded, languagesNeededOnServer);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (langs.length === 0) return null;
  const names = langs.map(languageName);
  return (
    <div style={{ marginBottom: "var(--s4)" }}>
      <Banner title="Translate to English">
        <div className={k.stack} style={{ gap: "var(--s2)" }}>
          <span>
            Chrome needs to download {names.length === 1 ? names[0] : `${names.slice(0, -1).join(", ")} and ${names.at(-1)}`} once to show this page in English. It
            runs on this laptop.
          </span>
          <span>
            <Button
              disabled={busy}
              aria-busy={busy}
              onClick={() => {
                setBusy(true);
                setError(null);
                void downloadLanguages(langs).then((r) => {
                  setBusy(false);
                  if (!r.ok) setError(r.message ?? "Chrome could not download every language.");
                });
              }}
            >
              {busy ? "Downloading…" : "Download"}
            </Button>
          </span>
          {error ? (
            <span role="alert" className={k.errorText}>
              {error}
            </span>
          ) : null}
        </div>
      </Banner>
    </div>
  );
}
