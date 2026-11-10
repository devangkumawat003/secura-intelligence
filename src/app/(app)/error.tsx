"use client"; // Error boundaries must be Client Components (Next 16 error.js)

import { useEffect } from "react";
import { Alert, Box, Button } from "@razorpay/blade/components";

/** P12: any page that throws shows this instead of a blank screen; Try again re-renders the page. */
export default function AppError({ error, retry }: { error: unknown; retry: () => void }) {
  useEffect(() => {
    console.error(error);
  }, [error]);
  return (
    <Box display="flex" flexDirection="column" gap="spacing.4" paddingY="spacing.6" maxWidth="640px">
      <Alert color="negative" emphasis="subtle" isFullWidth isDismissible={false} title="This page could not load" description="Something went wrong on our side. Try again; if it keeps failing, the error is in the server log." />
      <Box>
        <Button variant="secondary" onClick={() => retry()}>
          Try again
        </Button>
      </Box>
    </Box>
  );
}
