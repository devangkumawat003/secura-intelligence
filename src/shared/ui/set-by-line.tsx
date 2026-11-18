import k from "@/shared/kit/kit.module.css";

/**
 * "A person always wins": shows who set a value by hand and when, e.g.
 * "Set by hand by Asha on 14 May 2026". Names and dates come pre-formatted
 * (from audit_log on the server). Renders nothing when no one set it.
 */
export function SetByLine({
  who,
  when,
  reason,
}: {
  who: string | null;
  when: string | null;
  reason?: string | null;
  /** Kept for callers; the V7 kit has one small size. */
  size?: "xsmall" | "small";
}) {
  if (!who && !when) return null;
  const text = ["Set by hand", who ? `by ${who}` : null, when ? `on ${when}` : null].filter(Boolean).join(" ");
  return <span className={k.small}>{reason ? `${text}: “${reason}”` : text}</span>;
}
