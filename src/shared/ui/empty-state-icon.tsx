"use client";

import type { IconComponent } from "@razorpay/blade/components";

/**
 * The picture for a Blade `EmptyState` (`asset` prop): one large, muted icon
 * that says what would be here (docs/design.md › "Icons"). Decorative: the
 * title beside it carries the meaning.
 */
export function EmptyStateIcon({ icon: Icon }: { icon: IconComponent }) {
  return <Icon size="2xlarge" color="surface.icon.gray.muted" />;
}
