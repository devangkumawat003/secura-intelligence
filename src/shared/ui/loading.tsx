"use client";

import { Box, Skeleton } from "@razorpay/blade/components";

/** Standard loading placeholder for a streamed block. */
export function LoadingBlock({ rows = 3 }: { rows?: number }) {
  return (
    <Box display="flex" flexDirection="column" gap="spacing.3" aria-busy="true">
      {Array.from({ length: rows }, (_, i) => (
        <Skeleton key={i} height="20px" width={i === rows - 1 ? "60%" : "100%"} borderRadius="medium" />
      ))}
    </Box>
  );
}
