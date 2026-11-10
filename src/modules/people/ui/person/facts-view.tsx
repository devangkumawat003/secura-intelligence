"use client";

import { Box, Divider, EmptyState, Text, UserIcon } from "@razorpay/blade/components";
import { EmptyStateIcon } from "@/shared/ui/empty-state-icon";
import { AppLink } from "@/shared/ui/app-link";
import { ConfidenceBadge } from "@/shared/ui/confidence-badge";
import type { PersonFactView } from "../../server/person/types";

/** Facts about this person as plain sentences, each with its status and a link to the fact. */
export function PersonFactsView({ facts }: { facts: PersonFactView[] }) {
  if (facts.length === 0) {
    return (
      <EmptyState asset={<EmptyStateIcon icon={UserIcon} />}
        size="small"
        title="No facts about this person yet"
        description="Select their name or role on a saved page and add it as a fact."
      />
    );
  }
  return (
    <Box display="flex" flexDirection="column" gap="spacing.3">
      {facts.map((f, i) => (
        <Box key={f.id} display="flex" flexDirection="column" gap="spacing.2">
          {i > 0 && <Divider />}
          <AppLink href={`/claims/${f.id}`} size="medium">
            {f.sentence}
          </AppLink>
          <Box display="flex" alignItems="center" gap="spacing.3" flexWrap="wrap">
            <ConfidenceBadge confidence={f.confidence} computed={f.computed} isManual={f.isManual} disputed={f.disputed} />
            {f.when && (
              <Text size="small" color="surface.text.gray.muted">
                {f.when}
              </Text>
            )}
          </Box>
        </Box>
      ))}
    </Box>
  );
}
