"use client";

import { Box, Collapsible, CollapsibleBody, CollapsibleLink, Text } from "@razorpay/blade/components";
import { TranslateButton } from "@/modules/extraction";
import { SectionCard } from "@/shared/ui/section-card";
import type { PageTranslation } from "../../server/pages/suggestions";

/** The page in English (cached, asked for once): a reading aid beside the original, which stays the proof. */
export function TranslationCard({ itemId, translation }: { itemId: string; translation: PageTranslation | null }) {
  return (
    <SectionCard title="In English" about="A machine translation of the saved text, to read the page. Proof is always the original words.">
      {translation ? (
        <Box display="flex" flexDirection="column" gap="spacing.2" minWidth="0px">
          <Text size="xsmall" color="surface.text.gray.muted">
            {["Translated by AI", translation.createdOn ? `on ${translation.createdOn}` : null].filter(Boolean).join(" ")}
          </Text>
          <Text size="small">{translation.text.length > 600 ? `${translation.text.slice(0, 597)}…` : translation.text}</Text>
          {translation.text.length > 600 && (
            <Collapsible>
              <CollapsibleLink>Show the whole translation</CollapsibleLink>
              <CollapsibleBody>
                <Box display="flex" flexDirection="column" gap="spacing.3">
                  {translation.text
                    .slice(597)
                    .split(/\n{2,}/)
                    .map((para, i) => (
                      <Text key={i} size="small">
                        {para}
                      </Text>
                    ))}
                </Box>
              </CollapsibleBody>
            </Collapsible>
          )}
        </Box>
      ) : (
        <Box display="flex" flexDirection="column" gap="spacing.3">
          <Text size="small" color="surface.text.gray.muted">
            This page is not in English. Translate it once to read it here.
          </Text>
          <TranslateButton itemId={itemId} hasTranslation={false} />
        </Box>
      )}
    </SectionCard>
  );
}
