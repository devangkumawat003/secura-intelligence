"use client";

import type { MouseEvent, SyntheticEvent } from "react";
import { useRouter } from "next/navigation";
import { Link, type IconComponent } from "@razorpay/blade/components";

/**
 * Blade Link that navigates client-side (Blade's Link has no `as`). Keeps a
 * real href, so new-tab and modifier clicks still work.
 */
export function AppLink({
  href,
  children,
  size = "medium",
  color,
  icon,
}: {
  href: string;
  children: string;
  size?: "xsmall" | "small" | "medium" | "large";
  color?: "primary" | "white" | "neutral";
  icon?: IconComponent;
}) {
  const router = useRouter();
  function onClick(event: SyntheticEvent) {
    const e = event as MouseEvent;
    e.stopPropagation(); // a link inside a clickable row navigates once
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    e.preventDefault();
    router.push(href);
  }
  return (
    <Link href={href} onClick={onClick} size={size} color={color} icon={icon}>
      {children}
    </Link>
  );
}
