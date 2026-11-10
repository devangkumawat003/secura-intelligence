"use client";

import { useRouter } from "next/navigation";
import { Badge, Box, Button, CheckCircleIcon, EmptyState, Text } from "@razorpay/blade/components";
import { CollectedLine, TriageButtons } from "@/modules/collectors";
import { EmptyStateIcon } from "@/shared/ui/empty-state-icon";
import { ACTION_ICONS } from "@/shared/ui/action-icons";
import { PageTitleLink } from "@/shared/ui/page-title-link";
import type { UnreadPageRow } from "../../server/pages/types";
import { TIER_COLOR, TIER_LABELS, pageByline } from "./labels";

/** To do › ① Read new pages: one card per unread page, oldest first. */
export function ReadPagesCards({ rows }: { rows: readonly UnreadPageRow[] }) {
  const router = useRouter();
  if (rows.length === 0) {
    return <EmptyState asset={<EmptyStateIcon icon={CheckCircleIcon} />} title="All pages are read" description="Add a page to find new facts." />;
  }
  return (
    <Box display="flex" flexDirection="column" gap="spacing.3">
      {rows.map((r) => (
        <Box
          key={r.id}
          padding="spacing.5"
          borderRadius="medium"
          borderWidth="thin"
          borderColor="surface.border.gray.muted"
          display="flex"
          gap="spacing.4"
          alignItems="center"
          justifyContent="space-between"
          flexWrap="wrap"
        >
          <Box display="flex" flexDirection="column" gap="spacing.2" flex="1" minWidth="min(240px, 100%)">
            <Box display="flex" gap="spacing.3" alignItems="flex-start">
              <Box flex="1" minWidth="0px">
                <PageTitleLink title={r.title} url={r.url} href={`/pages/${r.id}`} size="medium" />
              </Box>
              {r.tier && (
                <Badge size="xsmall" color={TIER_COLOR[r.tier]}>
                  {TIER_LABELS[r.tier]}
                </Badge>
              )}
            </Box>
            <Text size="small" color="surface.text.gray.muted">
              {pageByline(r)}
            </Text>
            {r.collected && <CollectedLine info={r.collected} />}
            <Text size="small">Highlight the agency, the people and the facts in it.</Text>
          </Box>
          <Box display="flex" flexDirection="column" gap="spacing.2" alignItems="flex-end">
            <Button icon={ACTION_ICONS.read} variant="secondary" onClick={() => router.push(`/pages/${r.id}`)}>
              Open and read
            </Button>
            {r.collected && <TriageButtons itemId={r.id} />}
          </Box>
        </Box>
      ))}
    </Box>
  );
}
