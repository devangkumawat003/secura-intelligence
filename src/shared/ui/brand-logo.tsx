"use client";

import Image from "next/image";
import Link from "next/link";
import { Box, Text } from "@razorpay/blade/components";

/** Wordmark asset: "secura" + red dot (dark-mode artwork), 480×119 at 2×. */
const WORDMARK = { src: "/brand/secura-wordmark.webp", width: 480, height: 119 } as const;

/** small = mobile top bar, medium = sidebar (fits the 56px header bar), large = sign-in card. */
const SIZES = {
  small: { width: 72, text: "xsmall" },
  medium: { width: 88, text: "xsmall" },
  large: { width: 184, text: "medium" },
} as const;

/** Height of the app header bar; the sidebar brand block matches it so the two line up. */
export const HEADER_BAR_HEIGHT = "56px";

/**
 * The app's logo: the Secura wordmark with "Intelligence" under it.
 * Links home (To do) unless `asLink` is false.
 */
export function BrandLogo({ size = "medium", asLink = true }: { size?: keyof typeof SIZES; asLink?: boolean }) {
  const { width, text } = SIZES[size];
  const height = Math.round((WORDMARK.height / WORDMARK.width) * width);

  const mark = (
    <Box display="flex" flexDirection="column" gap="spacing.0" alignItems="flex-start">
      <Image src={WORDMARK.src} alt="Secura" width={width} height={height} priority />
      <Text size={text} weight="semibold" color="surface.text.gray.muted">
        Intelligence
      </Text>
    </Box>
  );

  return asLink ? (
    <Link href="/todo" aria-label="Secura Intelligence, go to To do" style={{ display: "inline-block", textDecoration: "none" }}>
      {mark}
    </Link>
  ) : (
    mark
  );
}
