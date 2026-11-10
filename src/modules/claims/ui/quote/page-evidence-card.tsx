"use client";

import { Badge, Box, Divider, EmptyState, FileTextIcon, Text } from "@razorpay/blade/components";
import { EmptyStateIcon } from "@/shared/ui/empty-state-icon";
import { AppLink } from "@/shared/ui/app-link";
import { ConfidenceBadge } from "@/shared/ui/confidence-badge";
import { SectionCard } from "@/shared/ui/section-card";
import type { PageEvidence } from "../../server/write/types";
import { STANCE_LABELS, describeClaim } from "./form-model";

/** Side card on a saved page: the facts this page is proof for, with their status in plain words. */
export function PageEvidenceCard({ evidence }: { evidence: readonly PageEvidence[] }) {
  return (
    <SectionCard
      title={`Facts from this page (${evidence.length})`}
      about="Underlined in the text: a solid line where this page agrees, a wavy red line where it disagrees."
    >
      {evidence.length === 0 ? (
        <EmptyState asset={<EmptyStateIcon icon={FileTextIcon} />} title="No facts yet" description="Select a sentence in the text and choose “A fact”." />
      ) : (
        <Box display="flex" flexDirection="column">
          {evidence.map((e, i) => (
            <Box key={e.id}>
              {i > 0 && <Divider />}
              <Box paddingY="spacing.3" display="flex" flexDirection="column" gap="spacing.2">
                {e.claim ? (
                  <AppLink href={`/claims/${e.claimId}`} size="small">
                    {describeClaim(e.claim)}
                  </AppLink>
                ) : (
                  <AppLink href={`/claims/${e.claimId}`} size="small">
                    Open the fact
                  </AppLink>
                )}
                <Box display="flex" gap="spacing.2" alignItems="center" flexWrap="wrap">
                  {e.claim && <ConfidenceBadge confidence={e.claim.confidence} isManual={e.claim.isManual} disputed={e.claim.disputed} size="xsmall" />}
                  <Badge size="xsmall" color={e.stance === "supports" ? "positive" : "negative"}>
                    {STANCE_LABELS[e.stance]}
                  </Badge>
                  {e.capturedVia === "ai_extract" && (
                    <Badge size="xsmall" color="neutral">
                      Suggested by AI
                    </Badge>
                  )}
                  {e.claim?.status === "archived" && (
                    <Badge size="xsmall" color="neutral">
                      Set aside
                    </Badge>
                  )}
                </Box>
                <Text size="small" color="surface.text.gray.muted">{`“${e.quote.length > 220 ? `${e.quote.slice(0, 217)}…` : e.quote}”`}</Text>
                {e.translation && (
                  <Text size="xsmall" color="surface.text.gray.muted">
                    {e.translation}
                  </Text>
                )}
                {!e.range && (
                  <Text size="xsmall" color="feedback.text.notice.intense">
                    Not found in the text
                  </Text>
                )}
              </Box>
            </Box>
          ))}
        </Box>
      )}
    </SectionCard>
  );
}
