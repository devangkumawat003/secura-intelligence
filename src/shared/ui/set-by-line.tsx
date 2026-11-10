"use client";

import { Text } from "@razorpay/blade/components";

/**
 * "A person always wins": shows who set a value by hand and when, e.g.
 * "Set by hand by Asha on 14 May 2026". Names and dates come pre-formatted
 * (from audit_log on the server). Renders nothing when no one set it.
 */
export function SetByLine({
  who,
  when,
  reason,
  size = "small",
}: {
  who: string | null;
  when: string | null;
  reason?: string | null;
  size?: "xsmall" | "small";
}) {
  if (!who && !when) return null;
  const text = ["Set by hand", who ? `by ${who}` : null, when ? `on ${when}` : null].filter(Boolean).join(" ");
  return (
    <Text size={size} color="surface.text.gray.muted">
      {reason ? `${text}: “${reason}”` : text}
    </Text>
  );
}
