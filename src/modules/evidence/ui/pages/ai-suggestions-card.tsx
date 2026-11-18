"use client";

import k from "@/shared/kit/kit.module.css";
import { SectionCard } from "@/shared/ui/section-card";
import type { PageAi } from "../../server/pages/suggestions";

const QUESTION_WORDS: Record<string, string> = { dock: "Dock", stage: "Stage", money: "Money", people: "Who leads", date: "Date" };

/**
 * Page viewer › what the reader proposed but a check refused. The AI suggestions themselves (status, how each compares
 * with the account, "Show in text") are listed once, at the top of the page (accounts `PageFindingsCard`, plan Part G);
 * this side card no longer repeats them. Nothing when nothing was refused.
 */
export function AiSuggestionsCard({ ai }: { ai: PageAi; onShow?: (start: number, end: number) => void }) {
  if (ai.refused.length === 0) return null;
  return (
    <SectionCard title={`Failed validation (${ai.refused.length})`} about="These never became suggestions: a check failed. Add them by hand if the page does state them.">
      <div className={k.stack} style={{ gap: 4 }}>
        {ai.refused.map((r, i) => (
          <span key={i} className={k.small}>{`${QUESTION_WORDS[r.question] ?? r.question}: ${r.value}, ${r.reason}`}</span>
        ))}
      </div>
    </SectionCard>
  );
}
