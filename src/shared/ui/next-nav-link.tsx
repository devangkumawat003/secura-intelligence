"use client";

import { forwardRef, type ComponentProps } from "react";
import Link from "next/link";

/**
 * Next's Link for Blade components that take `as` (TabNavItem, SideNavLink):
 * Blade passes `to`, not `href` (CLAUDE.md › Stack).
 */
export const NextNavLink = forwardRef<HTMLAnchorElement, Omit<ComponentProps<typeof Link>, "href"> & { to: string; href?: undefined }>(function NextNavLink({ to, ...props }, ref) {
  return <Link ref={ref} {...props} href={to} />;
});
