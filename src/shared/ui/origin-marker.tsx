"use client";

import { Badge, SparklesIcon, Tooltip, TooltipInteractiveWrapper, UserIcon } from "@razorpay/blade/components";

export type Origin = "manual" | "ai";

/**
 * Who found this: AI = neutral badge + sparkles + "Found by AI"; a person =
 * neutral badge + person icon. Colour is never the only signal.
 */
export function OriginMarker({ origin, size = "xsmall" }: { origin: Origin; size?: "xsmall" | "small" }) {
  const isAi = origin === "ai";
  return (
    <Tooltip content={isAi ? "Suggested by AI and accepted by a person (origin: ai)" : "Added by a person (origin: manual)"}>
      <TooltipInteractiveWrapper>
        <Badge color="neutral" size={size} icon={isAi ? SparklesIcon : UserIcon}>
          {isAi ? "Found by AI" : "Added by a person"}
        </Badge>
      </TooltipInteractiveWrapper>
    </Tooltip>
  );
}
