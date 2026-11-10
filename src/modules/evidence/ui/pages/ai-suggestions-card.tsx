"use client";

import { Badge, Box, Button, Collapsible, CollapsibleBody, CollapsibleLink, Text } from "@razorpay/blade/components";
import { AppLink } from "@/shared/ui/app-link";
import { SectionCard } from "@/shared/ui/section-card";
import { ORIGIN_WORDS, SUGGESTION_WORDS } from "@/shared/ui/words";
import type { PageAi } from "../../server/pages/suggestions";

const QUESTION_WORDS: Record<string, string> = { dock: "Dock", stage: "Stage", money: "Money", people: "Who leads", date: "Date" };

/** Page viewer › AI suggestions for this source: every suggestion, its status, and "Show in text". */
export function AiSuggestionsCard({ ai, onShow }: { ai: PageAi; onShow: (start: number, end: number) => void }) {
  const pending = ai.suggestions.filter((s) => s.status === "proposed");
  const decided = ai.suggestions.filter((s) => s.status !== "proposed");
  const byTarget = new Map<string, { label: string; href: string | null }>();
  for (const s of ai.suggestions) {
    const key = s.account?.id ?? `pending:${s.pendingName ?? ""}`;
    if (!byTarget.has(key)) byTarget.set(key, s.account ? { label: s.account.name, href: `/accounts/${s.account.id}/review` } : { label: `${s.pendingName ?? "a name"} (pending in Match review)`, href: "/inbox" });
  }
  return (
    <SectionCard title={`AI suggestions · ${ai.suggestions.length}`} about="What the AI read on this page, as the page's own words. A tint in the text marks each one; a person approves or rejects them in Review.">
      {ai.suggestions.length === 0 && ai.refused.length === 0 ? (
        <Text size="small" color="surface.text.gray.muted">
          {ai.readOn ? "The AI read this page and found nothing it could support with the page's words." : "The AI has not read this page yet."}
        </Text>
      ) : (
        <Box display="flex" flexDirection="column" gap="spacing.3">
          {[...byTarget.values()].map((t) => (
            <Box key={t.label} display="flex" gap="spacing.2" alignItems="center" flexWrap="wrap">
              <Text size="small" weight="semibold">{t.label}</Text>
              {t.href && (
                <AppLink href={t.href} size="xsmall">
                  Review
                </AppLink>
              )}
            </Box>
          ))}
          {[...pending, ...decided].map((s) => (
            <Box key={s.id} display="flex" flexDirection="column" gap="spacing.1" paddingY="spacing.2">
              <Box display="flex" gap="spacing.2" alignItems="center" flexWrap="wrap">
                <Text size="small">{`${QUESTION_WORDS[s.question] ?? s.question}: ${s.value}`}</Text>
                <Badge size="xsmall" color={s.status === "proposed" ? "information" : s.status === "rejected" ? "negative" : "positive"}>
                  {SUGGESTION_WORDS.status[s.status]}
                </Badge>
                {s.verdict && s.verdict !== "ok" && (
                  <Badge size="xsmall" color={s.verdict === "missed" ? "information" : "notice"}>
                    {SUGGESTION_WORDS.verdict[s.verdict]}
                  </Badge>
                )}
                <Text size="xsmall" color="surface.text.gray.muted">{ORIGIN_WORDS[s.origin]}</Text>
              </Box>
              <Text size="xsmall" color="surface.text.gray.muted">{`“${s.words.length > 140 ? `${s.words.slice(0, 137)}…` : s.words}”`}</Text>
              {s.wordsEnglish && <Text size="xsmall" color="surface.text.gray.muted">{`In English: ${s.wordsEnglish.length > 160 ? `${s.wordsEnglish.slice(0, 157)}…` : s.wordsEnglish}`}</Text>}
              <Box display="flex" gap="spacing.2">
                {s.start !== null && s.end !== null && (
                  <Button size="xsmall" variant="tertiary" onClick={() => onShow(s.start as number, s.end as number)}>
                    Show in text
                  </Button>
                )}
                {s.claimId && (
                  <AppLink href={`/claims/${s.claimId}`} size="xsmall">
                    The fact
                  </AppLink>
                )}
              </Box>
            </Box>
          ))}
          {ai.refused.length > 0 && (
            <Collapsible>
              <CollapsibleLink>{`Failed validation (${ai.refused.length})`}</CollapsibleLink>
              <CollapsibleBody>
                <Box display="flex" flexDirection="column" gap="spacing.1" paddingTop="spacing.2">
                  {ai.refused.map((r, i) => (
                    <Text key={i} size="xsmall" color="surface.text.gray.muted">
                      {`${QUESTION_WORDS[r.question] ?? r.question}: ${r.value} · ${r.reason}`}
                    </Text>
                  ))}
                  <Text size="xsmall" color="surface.text.gray.muted">These never became suggestions: a check failed. Add them by hand if the page does state them.</Text>
                </Box>
              </CollapsibleBody>
            </Collapsible>
          )}
        </Box>
      )}
    </SectionCard>
  );
}
