import Link from "next/link";
import type { ReactNode } from "react";
import s from "./researcher.module.css";

/**
 * The few Markdown forms the Researcher writes: paragraphs, bullet and numbered
 * lists, short headings, **bold**, `code` and [links](…). App links (/accounts/…)
 * navigate in place; web links open in a new tab; anything else stays text.
 */
const INLINE = /(\*\*[^*]+\*\*|`[^`]+`|\[[^\]]+\]\(\s*[^)\s]+\s*\))/g;

function inline(text: string): ReactNode[] {
  return text.split(INLINE).map((piece, i) => {
    if (!piece) return null;
    if (piece.startsWith("**") && piece.endsWith("**")) return <b key={i}>{piece.slice(2, -2)}</b>;
    if (piece.startsWith("`") && piece.endsWith("`")) return <code key={i}>{piece.slice(1, -1)}</code>;
    const link = /^\[([^\]]+)\]\(\s*([^)\s]+)\s*\)$/.exec(piece);
    if (link) {
      const [, label = "", href = ""] = link;
      if (href.startsWith("/"))
        return (
          <Link key={i} href={href}>
            {label}
          </Link>
        );
      if (/^https?:\/\//.test(href))
        return (
          <a key={i} href={href} target="_blank" rel="noreferrer noopener">
            {label}
          </a>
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
    const items = l.items.map((item, i) => <li key={i}>{inline(item)}</li>);
    blocks.push(l.ordered ? <ol key={`l${blocks.length}`}>{items}</ol> : <ul key={`l${blocks.length}`}>{items}</ul>);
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
      <p key={`p${blocks.length}`} className={heading ? s.mdHeading : undefined}>
        {inline(heading?.[1] ?? line)}
      </p>,
    );
  }
  flush();
  return (
    <div className={s.md} style={size === "small" ? { fontSize: "var(--fs-small)", lineHeight: "var(--lh-small)" } : undefined}>
      {blocks}
    </div>
  );
}
