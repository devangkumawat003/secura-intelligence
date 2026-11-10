"use client";

import type { ReactNode } from "react";
import { Box, Card, CardBody, CardHeader, CardHeaderLeading, CardHeaderTrailing } from "@razorpay/blade/components";

/**
 * Record-page section (docs/design.md §6.2): a title, a short "about" line,
 * optional actions on the right. Children carry their own loading, empty
 * and error states.
 */
export function SectionCard({
  title,
  about,
  actions,
  children,
}: {
  title: string;
  about?: string;
  actions?: ReactNode;
  children: ReactNode;
}) {
  return (
    <Card padding="spacing.5" elevation="none" width="100%">
      <CardHeader>
        <CardHeaderLeading title={title} subtitle={about} />
        {actions ? <CardHeaderTrailing visual={<Box>{actions}</Box>} /> : null}
      </CardHeader>
      <CardBody>{children}</CardBody>
    </Card>
  );
}
