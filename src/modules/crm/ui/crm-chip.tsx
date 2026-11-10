"use client";

import { Badge, Box, Tooltip, TooltipInteractiveWrapper } from "@razorpay/blade/components";
import { CRM_SYSTEM_WORDS, type CrmSystem } from "../rules/vocab";

/**
 * "In FlytForce" / "In Argus" (S-local-15): the agency exists in that CRM.
 * Neutral: being in a CRM is context, not a judgement. Renders nothing when
 * the list is empty.
 */
export function CrmChips({ systems, size = "small" }: { systems: readonly CrmSystem[] | null | undefined; size?: "xsmall" | "small" | "medium" }) {
  if (!systems || systems.length === 0) return null;
  return (
    <Box display="flex" gap="spacing.2" flexWrap="wrap">
      {systems.map((s) => (
        <Tooltip key={s} content={`This organisation exists in ${CRM_SYSTEM_WORDS[s]}. Its lead policy is set in Settings › CRM sync.`}>
          <TooltipInteractiveWrapper>
            <Badge size={size} color="neutral">
              {`In ${CRM_SYSTEM_WORDS[s]}`}
            </Badge>
          </TooltipInteractiveWrapper>
        </Tooltip>
      ))}
    </Box>
  );
}
