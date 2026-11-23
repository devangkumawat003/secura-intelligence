"use client";

import { useId, useState } from "react";
import { Small } from "@/shared/kit";
import { connectSnippets, setupPrompt } from "./connect-snippets";
import { CopyButton } from "./copy-button";
import styles from "./api-keys.module.css";

/**
 * Connect (Supabase's "Connect" panel pattern): the server address, then one tab per way to add it: Prompt (paste into
 * any agent and it sets itself up), Claude Code, Cursor, Claude Desktop. Without a key the text carries <YOUR_API_KEY>.
 */
export function ConnectPanel({ serverUrl, apiKey }: { serverUrl: string; apiKey?: string }) {
  const snippets = [
    { client: "Prompt", where: "Paste into your agent (Claude Code, Cursor, Claude Desktop, Codex). It adds the server and tests it.", text: setupPrompt(serverUrl, apiKey) },
    ...connectSnippets(serverUrl, apiKey ?? "<YOUR_API_KEY>"),
  ];
  const [active, setActive] = useState(0);
  const base = useId();
  const current = snippets[active] ?? snippets[0];
  if (!current) return null;

  return (
    <div className={styles.connect}>
      <div className={styles.connectHead}>
        <Small>Server address</Small>
        <div className={styles.codeRow}>
          <code className={styles.codeInline}>{serverUrl}</code>
          <CopyButton text={serverUrl} label="Copy the server address" />
        </div>
      </div>

      <div role="tablist" aria-label="How to connect" className={styles.tabs}>
        {snippets.map((s, i) => (
          <button
            key={s.client}
            type="button"
            role="tab"
            id={`${base}-tab-${i}`}
            aria-selected={i === active}
            aria-controls={`${base}-panel`}
            tabIndex={i === active ? 0 : -1}
            className={styles.tab}
            onClick={() => setActive(i)}
            onKeyDown={(e) => {
              if (e.key !== "ArrowRight" && e.key !== "ArrowLeft") return;
              const next = (active + (e.key === "ArrowRight" ? 1 : snippets.length - 1)) % snippets.length;
              setActive(next);
              document.getElementById(`${base}-tab-${next}`)?.focus();
            }}
          >
            {s.client}
          </button>
        ))}
      </div>

      <div role="tabpanel" id={`${base}-panel`} aria-labelledby={`${base}-tab-${active}`} className={styles.panel}>
        <div className={styles.panelHead}>
          <Small>{current.where}</Small>
          <CopyButton text={current.text} label={`Copy: ${current.client}`} />
        </div>
        <pre className={styles.code} tabIndex={0}>
          {current.text}
        </pre>
      </div>
    </div>
  );
}
