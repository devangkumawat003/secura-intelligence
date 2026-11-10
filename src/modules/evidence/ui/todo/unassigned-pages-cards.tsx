"use client";

import { useRouter } from "next/navigation";
import { Badge, Box, Button, CheckCircleIcon, EmptyState, Text } from "@razorpay/blade/components";
import { EmptyStateIcon } from "@/shared/ui/empty-state-icon";
import { ACTION_ICONS } from "@/shared/ui/action-icons";
import { PageTitleLink } from "@/shared/ui/page-title-link";
import { TIER_COLOR, TIER_LABELS, pageByline } from "../pages/labels";
import type { UnassignedPageRow } from "./queries";

/** To do › Unassigned pages: saved pages with no agency on them yet. */
export function UnassignedPagesCards({ rows, capped }: { rows: readonly UnassignedPageRow[]; capped: boolean }) {
  const router = useRouter();
  if (rows.length === 0) {
    return (
      <EmptyState
        asset={<EmptyStateIcon icon={CheckCircleIcon} />}
        title="Every page has an agency"
        description={capped ? "The newest saved pages all have an agency marked." : "Each saved page has an agency marked on it."}
      />
    );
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
            <Text size="small">
              {r.unread ? "Nothing marked yet. Mark the agency, the people and the facts in it." : "No agency marked yet. Mark the agency it is about."}
            </Text>
          </Box>
          <Button icon={ACTION_ICONS.read} variant="secondary" onClick={() => router.push(`/pages/${r.id}`)}>
            Open and mark names
          </Button>
        </Box>
      ))}
    </Box>
  );
}
