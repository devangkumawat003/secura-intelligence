"use client";

import { ArrowLeftIcon, BookmarkIcon, Box, EmptyState, Skeleton } from "@razorpay/blade/components";
import { EmptyStateIcon } from "@/shared/ui/empty-state-icon";
import { AppLink } from "@/shared/ui/app-link";
import { LoadingBlock } from "@/shared/ui/loading";

/** `/pages` while the list streams in. */
export function SavedPagesSkeleton() {
  return (
    <Box display="flex" flexDirection="column" gap="spacing.4" aria-busy="true">
      <Skeleton height="40px" width="560px" maxWidth="100%" borderRadius="medium" />
      <LoadingBlock rows={8} />
    </Box>
  );
}

/** `/pages/[id]` while the page streams in. */
export function SavedPageSkeleton() {
  return (
    <Box display="flex" flexDirection="column" gap="spacing.6" aria-busy="true">
      <Skeleton height="16px" width="80px" borderRadius="medium" />
      <Skeleton height="40px" width="60%" borderRadius="medium" />
      <Skeleton height="16px" width="40%" borderRadius="medium" />
      <Box display="grid" gridTemplateColumns={{ base: "1fr", l: "3fr 2fr" }} gap="spacing.6">
        <LoadingBlock rows={12} />
        <LoadingBlock rows={6} />
      </Box>
    </Box>
  );
}

/** `/pages/[id]` for an unknown id. */
export function SavedPageNotFound() {
  return (
    <Box display="flex" flexDirection="column" gap="spacing.5">
      <AppLink href="/todo" size="small" icon={ArrowLeftIcon}>
        To do
      </AppLink>
      <EmptyState asset={<EmptyStateIcon icon={BookmarkIcon} />} title="Page not found" description="This saved page does not exist, or you can't open it." />
    </Box>
  );
}
