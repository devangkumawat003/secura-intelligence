"use client";

import {
  ArrowLeftIcon,
  Box,
  BuildingIcon,
  EmptyState,
  Heading,
  Skeleton,
  Text,
} from "@razorpay/blade/components";
import { EmptyStateIcon } from "@/shared/ui/empty-state-icon";
import { AppLink } from "@/shared/ui/app-link";
import { LoadingBlock } from "@/shared/ui/loading";

/** Static shell for `/accounts` while the list streams in. */
export function AccountsListSkeleton() {
  return (
    <Box display="flex" flexDirection="column" gap="spacing.6" aria-busy="true">
      <Box>
        <Text size="xsmall" weight="semibold" color="surface.text.gray.muted" textTransform="uppercase">
          Universe · DFR
        </Text>
        <Box marginTop="spacing.2">
          <Heading as="h1" size="large">
            Accounts
          </Heading>
        </Box>
      </Box>
      <Box display="flex" gap="spacing.4" flexWrap="wrap">
        {Array.from({ length: 6 }, (_, i) => (
          <Skeleton key={i} height="36px" width="160px" borderRadius="medium" />
        ))}
      </Box>
      <LoadingBlock rows={8} />
    </Box>
  );
}

/** Static shell for `/accounts/[id]` while the account streams in. */
export function AccountPageSkeleton() {
  return (
    <Box display="flex" flexDirection="column" gap="spacing.6" aria-busy="true">
      <Skeleton height="16px" width="120px" borderRadius="medium" />
      <Skeleton height="40px" width="50%" borderRadius="medium" />
      <Box display="flex" gap="spacing.4" flexWrap="wrap">
        {Array.from({ length: 6 }, (_, i) => (
          <Skeleton key={i} height="88px" width="150px" borderRadius="medium" />
        ))}
      </Box>
      <LoadingBlock rows={6} />
    </Box>
  );
}

/** `/accounts/[id]` for an id that does not exist. */
export function AccountNotFound() {
  return (
    <Box display="flex" flexDirection="column" gap="spacing.5">
      <AppLink href="/accounts" size="small" icon={ArrowLeftIcon}>
        All accounts
      </AppLink>
      <EmptyState
        asset={<EmptyStateIcon icon={BuildingIcon} />}
        title="Account not found"
        description="This account does not exist, or you do not have access to it."
      />
    </Box>
  );
}
