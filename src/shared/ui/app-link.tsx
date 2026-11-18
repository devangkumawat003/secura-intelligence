"use client";

import Link from "next/link";
import type { ReactNode } from "react";

/**
 * A client-side link (next/link). Keeps a real href, so new-tab and modifier
 * clicks still work. `size`, `color` and `icon` are kept for old callers and
 * ignored: V7 links are plain underlined ink.
 */
export function AppLink({
  href,
  children,
}: {
  href: string;
  children: ReactNode;
  size?: "xsmall" | "small" | "medium" | "large";
  color?: "primary" | "white" | "neutral";
  icon?: unknown;
}) {
  // A link inside a clickable row navigates once.
  return (
    <Link href={href} onClick={(e) => e.stopPropagation()}>
      {children}
    </Link>
  );
}
