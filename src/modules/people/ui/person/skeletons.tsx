"use client";

import { Box, EmptyState, Skeleton, UserIcon } from "@razorpay/blade/components";
import { ACTION_ICONS } from "@/shared/ui/action-icons";
import { EmptyStateIcon } from "@/shared/ui/empty-state-icon";
import { AppLink } from "@/shared/ui/app-link";
import { LoadingBlock } from "@/shared/ui/loading";

/** Static shell for `/people/[id]` while the person streams in. */
export function PersonPageSkeleton() {
  return (
    <Box display="flex" flexDirection="column" gap="spacing.6" aria-busy="true">
      <Skeleton height="16px" width="120px" borderRadius="medium" />
      <Skeleton height="40px" width="40%" borderRadius="medium" />
      <Skeleton height="20px" width="60%" borderRadius="medium" />
      <LoadingBlock rows={6} />
    </Box>
  );
}

/** `/people/[id]` for an id that does not exist. */
export function PersonNotFound() {
  return (
    <Box display="flex" flexDirection="column" gap="spacing.5">
      <AppLink href="/accounts" size="small" icon={ACTION_ICONS.back}>
        All accounts
      </AppLink>
      <EmptyState asset={<EmptyStateIcon icon={UserIcon} />} title="Person not found" description="This person does not exist, or you do not have access to them." />
    </Box>
  );
}
