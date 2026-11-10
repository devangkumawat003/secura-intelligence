"use client";

import { catchError, type ErrorInfo } from "next/error";
import { Alert } from "@razorpay/blade/components";

function SectionErrorFallback({ label }: { label: string }, { error, retry }: ErrorInfo) {
  const message = error instanceof Error && error.message ? error.message : "Unknown error.";
  return (
    <Alert
      color="negative"
      emphasis="subtle"
      isDismissible={false}
      isFullWidth
      title={`Could not load ${label}`}
      description={message}
      actions={{ primary: { text: "Retry", onClick: () => retry() } }}
    />
  );
}

/** Error boundary for one section: an Alert with Retry (re-fetches the section). */
export const SectionErrorBoundary = catchError(SectionErrorFallback);
