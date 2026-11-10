"use client";

import { Badge, Tooltip, TooltipInteractiveWrapper } from "@razorpay/blade/components";
import type { ResearchStatus } from "../server/types";
import { RESEARCH_STATUS_LABELS } from "./review/labels";

const COLOR = { not_researched: "neutral", researching: "information", researched: "positive" } as const;

/** Research status of an agency (owner decision 10): Not researched yet / Being researched / Researched. */
export function ResearchStatusChip({
  status,
  researchedOn,
  size = "medium",
}: {
  status: ResearchStatus;
  researchedOn?: string | null;
  size?: "xsmall" | "small" | "medium";
}) {
  const words = RESEARCH_STATUS_LABELS[status];
  const hint = status === "researched" && researchedOn ? `${words.hint} Marked on ${researchedOn}.` : words.hint;
  return (
    <Tooltip content={hint}>
      <TooltipInteractiveWrapper>
        <Badge size={size} color={COLOR[status]}>
          {words.label}
        </Badge>
      </TooltipInteractiveWrapper>
    </Tooltip>
  );
}
