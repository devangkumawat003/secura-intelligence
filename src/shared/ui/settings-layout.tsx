"use client";

import type { ReactNode } from "react";
import { Box } from "@razorpay/blade/components";

/** Two-column settings frame: a 220 px sub-navigation and the page; one column below the m breakpoint. */
export function SettingsLayoutFrame({ nav, children }: { nav: ReactNode; children: ReactNode }) {
  return (
    <Box display="flex" flexDirection={{ base: "column", m: "row" }} gap={{ base: "spacing.0", m: "spacing.8" }} alignItems="flex-start">
      <Box width={{ base: "100%", m: "220px" }} flexShrink={0} position={{ base: "static", m: "sticky" }} top="spacing.5">
        {nav}
      </Box>
      <Box flex="1" minWidth="0px" width="100%" maxWidth="960px">
        {children}
      </Box>
    </Box>
  );
}
