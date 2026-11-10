"use client";

import { Box, Heading, Skeleton, Text } from "@razorpay/blade/components";
import { LoadingBlock } from "@/shared/ui/loading";

/** Static shell for `/champions` while the list streams in. */
export function ChampionsListSkeleton() {
  return (
    <Box display="flex" flexDirection="column" gap="spacing.6" aria-busy="true">
      <Box>
        <Text size="xsmall" weight="semibold" color="surface.text.gray.muted" textTransform="uppercase">
          Records · DFR
        </Text>
        <Box marginTop="spacing.2">
          <Heading as="h1" size="large">
            Champions
          </Heading>
        </Box>
      </Box>
      <Box display="flex" gap="spacing.4" flexWrap="wrap">
        {Array.from({ length: 5 }, (_, i) => (
          <Skeleton key={i} height="36px" width="180px" borderRadius="medium" />
        ))}
      </Box>
      <LoadingBlock rows={8} />
    </Box>
  );
}
