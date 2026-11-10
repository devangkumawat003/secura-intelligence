"use client";

import { Badge, Tooltip, TooltipInteractiveWrapper } from "@razorpay/blade/components";
import { LEVEL_SOURCE_WORDS, LEVEL_WORDS } from "@/shared/ui/words";
import type { Level, LevelSource } from "../../server/person/types";

/** Seniority level chip; the tooltip says what it means and where it came from. */
export function LevelChip({ level, source }: { level: Level | null; source: LevelSource | null }) {
  if (!level) {
    return (
      <Tooltip content="No level yet. Set it by hand, or it comes from the country's rank list once one is approved.">
        <TooltipInteractiveWrapper>
          <Badge color="neutral" size="small">
            Level not known
          </Badge>
        </TooltipInteractiveWrapper>
      </Tooltip>
    );
  }
  const words = LEVEL_WORDS[level];
  const from = source ? LEVEL_SOURCE_WORDS[source] : null;
  return (
    <Tooltip content={from ? `${words.hint} ${from}.` : words.hint}>
      <TooltipInteractiveWrapper>
        <Badge color={source === "manual" ? "primary" : "information"} size="small">
          {words.label}
        </Badge>
      </TooltipInteractiveWrapper>
    </Tooltip>
  );
}
