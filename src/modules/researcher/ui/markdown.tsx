"use client";

import type { ReactNode } from "react";
import { Box, Link, Text } from "@razorpay/blade/components";
import { ACTION_ICONS } from "@/shared/ui/action-icons";
import { AppLink } from "@/shared/ui/app-link";

/**
 * The few Markdown forms the Researcher writes: paragraphs, bullet and numbered
 * lists, short headings, **bold**, `code` and [links](…). App links (/accounts/…)
 * navigate in place; web links open in a new tab; anything else stays text.
 */
const INLINE = /(\*\*[^*]+\*\*|`[^`]+`|\[[^\]]+\]\(\s*[^)\s]+\s*\))/g;

function inline(text: string, size: "small" | "medium"): ReactNode[] {
  return text.split(INLINE).map((piece, i) => {
    if (!piece) return null;
    if (piece.startsWith("**") && piece.endsWith("**")) {
      return (
        <Text key={i} as="span" size={size} weight="semibold">
          {piece.slice(2, -2)}
        </Text>
      );
    }
    if (piece.startsWith("`") && piece.endsWith("`")) {
      return (
        <Text key={i} as="span" size={size} color="surface.text.gray.muted">
          {piece.slice(1, -1)}
        </Text>
      );
    }
    const link = /^\[([^\]]+)\]\(\s*([^)\s]+)\s*\)$/.exec(piece);
    if (link) {
      const [, label = "", href = ""] = link;
      if (href.startsWith("/")) return <AppLink key={i} href={href} size={size}>{label}</AppLink>;
      if (/^https?:\/\//.test(href))
        return (
          <Link key={i} href={href} target="_blank" rel="noreferrer noopener" size={size} icon={ACTION_ICONS.external} iconPosition="right">
            {label}
          </Link>
        );
      return label;
    }
    return piece;
  });
}

export function Markdown({ text, size = "medium" }: { text: string; size?: "small" | "medium" }) {
  const blocks: ReactNode[] = [];
  let list: { ordered: boolean; items: string[] } | null = null;
  const flush = () => {
    if (!list) return;
    const l = list;
    blocks.push(
      <Box key={`l${blocks.length}`} display="flex" flexDirection="column" gap="spacing.1">
        {l.items.map((item, i) => (
          <Box key={i} display="flex" gap="spacing.2" minWidth="0px">
            <Text size={size} color="surface.text.gray.muted">
              {l.ordered ? `${i + 1}.` : "•"}
            </Text>
            <Box flex="1" minWidth="0px">
              <Text size={size}>{inline(item, size)}</Text>
            </Box>
          </Box>
        ))}
      </Box>,
    );
    list = null;
  };
  for (const raw of text.split("\n")) {
    const line = raw.trimEnd();
    const bullet = /^\s*[-*•]\s+(.*)$/.exec(line);
    const numbered = /^\s*\d+[.)]\s+(.*)$/.exec(line);
    if (bullet || numbered) {
      const ordered = !!numbered;
      if (list && list.ordered !== ordered) flush();
      list ??= { ordered, items: [] };
      list.items.push((bullet?.[1] ?? numbered?.[1] ?? "").trim());
      continue;
    }
    flush();
    if (!line.trim()) continue;
    const heading = /^#{1,4}\s+(.*)$/.exec(line);
    blocks.push(
      <Text key={`p${blocks.length}`} size={size} weight={heading ? "semibold" : "regular"}>
        {inline(heading?.[1] ?? line, size)}
      </Text>,
    );
  }
  flush();
  return (
    <Box display="flex" flexDirection="column" gap="spacing.3" minWidth="0px">
      {blocks}
    </Box>
  );
}
