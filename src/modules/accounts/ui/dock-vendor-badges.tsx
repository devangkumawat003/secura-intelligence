"use client";

import { Badge, Box, Text } from "@razorpay/blade/components";
import { COMPETITOR_DOCK_VENDORS, DEFAULT_LEAD_PARAMS, isDockVendor } from "@/modules/leads";
import { CONFIDENCE_WORDS } from "@/shared/ui/words";
import type { Confidence } from "@/modules/claims";

/**
 * "Dock vendor" at a glance (owner, 3 Nov 2026), on the Accounts list and the
 * account page. One badge per vendor of the account's dock facts: DJI green
 * when Proven, a competitor in amber, any other vendor and Unknown neutral.
 * A vendor not yet Proven says so ("· Probably true", "· Not proven yet").
 */
export type DockVendorItem = { vendor: string; confidence: Confidence };

function color(v: DockVendorItem): "positive" | "notice" | "neutral" {
  if (isDockVendor(v.vendor, DEFAULT_LEAD_PARAMS.dockVendors)) return v.confidence === "confirmed" ? "positive" : "neutral";
  if (COMPETITOR_DOCK_VENDORS.some((c) => isDockVendor(v.vendor, [c]))) return "notice";
  return "neutral";
}

export function DockVendorBadges({ vendors, size = "xsmall", empty = "—" }: { vendors: readonly DockVendorItem[]; size?: "xsmall" | "small" | "medium"; empty?: string }) {
  if (vendors.length === 0) {
    return (
      <Text size="small" color="surface.text.gray.muted">
        {empty}
      </Text>
    );
  }
  return (
    <Box display="flex" gap="spacing.2" flexWrap="wrap" alignItems="center">
      {vendors.map((v) => (
        <Badge key={v.vendor} size={size} color={color(v)}>
          {v.confidence === "confirmed" ? v.vendor : `${v.vendor} · ${CONFIDENCE_WORDS[v.confidence].label}`}
        </Badge>
      ))}
    </Box>
  );
}
