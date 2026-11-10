"use client";

import { useState, type ReactNode } from "react";
import type { PageAi } from "../../server/pages/suggestions";
import type { MentionView } from "../../server/pages/types";
import { AiSuggestionsCard } from "./ai-suggestions-card";
import { PageWorkspace, type FocusRange, type QuoteHighlight } from "./page-view";

/**
 * The workspace with the AI suggestions card: "Show in text" sets a focus the
 * reader outlines and scrolls to; a focus from the link (`?answer=` …) opens
 * the page at those words first.
 */
export function PageWorkspaceWithAi({ itemId, text, mentions, quotes, urlFocus, ai, aside }: { itemId: string; text: string; mentions: MentionView[]; quotes: QuoteHighlight[]; urlFocus: FocusRange | null; ai: PageAi; aside: ReactNode }) {
  const [shown, setShown] = useState<FocusRange | null>(null);
  return (
    <PageWorkspace
      itemId={itemId}
      text={text}
      mentions={mentions}
      quotes={quotes}
      focus={shown ?? urlFocus}
      aside={
        <>
          <AiSuggestionsCard ai={ai} onShow={(start, end) => setShown({ start, end, label: "AI suggestion" })} />
          {aside}
        </>
      }
    />
  );
}
