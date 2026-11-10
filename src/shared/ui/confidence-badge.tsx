"use client";

import {
  AlertTriangleIcon,
  Badge,
  Box,
  CheckCircleIcon,
  CheckIcon,
  HelpCircleIcon,
  LockIcon,
  Tooltip,
  TooltipInteractiveWrapper,
} from "@razorpay/blade/components";
import { CONFIDENCE_WORDS, DISPUTED_WORDS, MANUAL_WORDS } from "./words";

/** Confidence labels. Mirrors CONFIDENCE_LABELS in @/modules/claims (shared cannot import modules). */
export type ConfidenceLabel = "confirmed" | "likely" | "unverified" | "contradicted";

const COLOR = {
  confirmed: "positive",
  likely: "information",
  unverified: "neutral",
  contradicted: "negative",
} as const;

/** Colour is never the only signal: each status also has its own icon (docs/design.md › "Icons"). */
const ICON = {
  confirmed: CheckCircleIcon,
  likely: CheckIcon,
  unverified: HelpCircleIcon,
  contradicted: AlertTriangleIcon,
} as const;

/**
 * Status of a fact in plain words (docs/design.md §2, words.ts): "Proven",
 * "Probably true", … plus "Set by hand" and "A weaker source disagrees".
 * The one-line meaning sits in a tooltip.
 */
export function ConfidenceBadge({
  confidence,
  isManual = false,
  computed,
  disputed = false,
  size = "small",
}: {
  confidence: ConfidenceLabel;
  /** True when a person set the status by hand. */
  isManual?: boolean;
  /** The status the sources give, shown in the "set by hand" tooltip. */
  computed?: ConfidenceLabel;
  disputed?: boolean;
  size?: "xsmall" | "small" | "medium";
}) {
  const words = CONFIDENCE_WORDS[confidence];
  return (
    <Box display="inline-flex" alignItems="center" gap="spacing.2" flexWrap="wrap">
      <Tooltip content={`${words.hint} (${confidence})`}>
        <TooltipInteractiveWrapper>
          <Badge color={COLOR[confidence]} size={size} icon={ICON[confidence]}>
            {words.label}
          </Badge>
        </TooltipInteractiveWrapper>
      </Tooltip>
      {isManual && (
        <Tooltip
          content={
            computed
              ? `${MANUAL_WORDS.hint} The sources say: ${CONFIDENCE_WORDS[computed].label}. (manual override)`
              : `${MANUAL_WORDS.hint} (manual override)`
          }
        >
          <TooltipInteractiveWrapper>
            <Badge color="neutral" emphasis="intense" size={size} icon={LockIcon}>
              {MANUAL_WORDS.label}
            </Badge>
          </TooltipInteractiveWrapper>
        </Tooltip>
      )}
      {disputed && (
        <Tooltip content={`${DISPUTED_WORDS.hint} (disputed)`}>
          <TooltipInteractiveWrapper>
            <Badge color="notice" size={size} icon={AlertTriangleIcon}>
              {DISPUTED_WORDS.label}
            </Badge>
          </TooltipInteractiveWrapper>
        </Tooltip>
      )}
    </Box>
  );
}
