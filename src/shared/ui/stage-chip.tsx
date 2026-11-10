"use client";

import { Badge, Box, Tooltip, TooltipInteractiveWrapper } from "@razorpay/blade/components";
import { STAGE_WORDS } from "./words";

/** Drone program stage ladder. Mirrors DFR_STAGES in @/modules/claims (shared cannot import modules). */
export type StageLabel = "ended" | "expanded" | "deployed" | "procurement" | "pilot" | "intent";

/** Plain stage words ("Testing (pilot)", "Using it", …). */
export const STAGE_TEXT: Record<StageLabel, string> = {
  ended: STAGE_WORDS.ended.label,
  expanded: STAGE_WORDS.expanded.label,
  deployed: STAGE_WORDS.deployed.label,
  procurement: STAGE_WORDS.procurement.label,
  pilot: STAGE_WORDS.pilot.label,
  intent: STAGE_WORDS.intent.label,
};

/**
 * Where an agency is with drones, in plain words, with a "needs a re-check"
 * flag when "Using it" has no proof newer than 12 months. `null` = no proven
 * stage yet. The technical stage name is in the tooltip.
 */
export function StageChip({
  stage,
  isStale = false,
  size = "small",
}: {
  stage: StageLabel | null;
  isStale?: boolean;
  size?: "xsmall" | "small" | "medium";
}) {
  if (!stage) {
    return (
      <Badge color="neutral" size={size}>
        No stage yet
      </Badge>
    );
  }
  return (
    <Box display="inline-flex" alignItems="center" gap="spacing.2" flexWrap="wrap">
      <Tooltip content={`Stage: ${STAGE_WORDS[stage].technical}`}>
        <TooltipInteractiveWrapper>
          <Badge color="primary" size={size}>
            {STAGE_TEXT[stage]}
          </Badge>
        </TooltipInteractiveWrapper>
      </Tooltip>
      {isStale && (
        <Tooltip content="No proof newer than 12 months. Check that it is still true. (stale)">
          <TooltipInteractiveWrapper>
            <Badge color="notice" size={size}>
              Needs a re-check
            </Badge>
          </TooltipInteractiveWrapper>
        </Tooltip>
      )}
    </Box>
  );
}
