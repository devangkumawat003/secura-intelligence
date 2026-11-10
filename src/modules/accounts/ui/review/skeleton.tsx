"use client";

import { Box, Heading } from "@razorpay/blade/components";
import { LoadingBlock } from "@/shared/ui/loading";
import { REVIEW_LABELS } from "./labels";

/** Static shell for the agency review screen while it streams in. */
export function AgencyReviewSkeleton() {
  return (
    <Box display="flex" flexDirection="column" gap="spacing.6" aria-busy="true">
      <Heading as="h1" size="xlarge">
        {REVIEW_LABELS.title}
      </Heading>
      <LoadingBlock rows={10} />
    </Box>
  );
}
