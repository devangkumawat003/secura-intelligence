"use client";

import { Badge, Tooltip, TooltipInteractiveWrapper } from "@razorpay/blade/components";
import { WAY_IN_WORDS, type WayIn } from "../rules/vocab";

const COLOR = { set: "positive", warm: "positive", nearby: "information" } as const satisfies Record<WayIn, string>;

/**
 * "Warm path available" / "Nearby customer" / "Way in set" (docs/design.md
 * § 7.1b). Renders nothing when there is no way in. Used in the account
 * masthead and the accounts list.
 */
export function WayInChip({ wayIn, size = "medium" }: { wayIn: WayIn | null; size?: "xsmall" | "small" | "medium" }) {
  if (!wayIn) return null;
  const words = WAY_IN_WORDS[wayIn];
  return (
    <Tooltip content={words.hint}>
      <TooltipInteractiveWrapper>
        <Badge size={size} color={COLOR[wayIn]}>
          {words.label}
        </Badge>
      </TooltipInteractiveWrapper>
    </Tooltip>
  );
}
