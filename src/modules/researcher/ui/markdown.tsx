import Link from "next/link";
import type { ReactNode } from "react";
import s from "./researcher.module.css";

/**
 * The Researcher's answers as rendered Markdown (owner, 18 Nov 2026: "other chatbots render .md replies").
 * GitHub-flavoured basics, no package: paragraphs, headings, bullet / numbered lists (nested by indent), tables,
 * quotes, fenced code, rules, **bold**, *italic*, `code`, ~~strike~~ and [links](…), nested inside each other
 * (a link inside bold works). App links (/accounts/…) navigate in place; web links open in a new tab; any other
 * address stays text. Nothing is rendered as raw HTML.
 */

/* ---------------- inline ---------------- */

type Rule = { re: RegExp; render: (m: RegExpExecArray, key: string) => ReactNode };

function linkNode(label: ReactNode, href: string, key: string): ReactNode {
  if (href.startsWith("/"))
    return (
      <Link key={key} href={href}>
        {label}
      </Link>
    );
  if (/^https?:\/\//.test(href))
    return (
      <a key={key} href={href} target="_blank" rel="noreferrer noopener">
        {label}
      </a>
    );
  return <span key={key}>{label}</span>;
}

const RULES: Rule[] = [
  { re: /`([^`]+)`/, render: (m, key) => <code key={key}>{m[1]}</code> },
  { re: /\[([^\]]+)\]\(\s*<?([^)\s>]+)>?(?:\s+"[^"]*")?\s*\)/, render: (m, key) => linkNode(inline(m[1] ?? "", key), m[2] ?? "", key) },
  { re: /\*\*([\s\S]+?)\*\*/, render: (m, key) => <strong key={key}>{inline(m[1] ?? "", key)}</strong> },
  { re: /__([\s\S]+?)__/, render: (m, key) => <strong key={key}>{inline(m[1] ?? "", key)}</strong> },
  { re: /~~([\s\S]+?)~~/, render: (m, key) => <s key={key}>{inline(m[1] ?? "", key)}</s> },
  { re: /(?<![\w*])\*(?!\s)([^*\n]+?)\*(?![\w*])/, render: (m, key) => <em key={key}>{inline(m[1] ?? "", key)}</em> },
  { re: /(?<![\w_])_(?!\s)([^_\n]+?)_(?![\w_])/, render: (m, key) => <em key={key}>{inline(m[1] ?? "", key)}</em> },
  { re: /<(https?:\/\/[^>\s]+)>/, render: (m, key) => linkNode(m[1], m[1] ?? "", key) },
];

/** Inline Markdown: takes the earliest match among the rules, renders it (recursively), and goes on after it. */
function inline(text: string, keyBase = "i"): ReactNode[] {
  const out: ReactNode[] = [];
  let rest = text;
  let n = 0;
  while (rest) {
    let best: { m: RegExpExecArray; rule: Rule } | null = null;
    for (const rule of RULES) {
      const m = rule.re.exec(rest);
      if (m && (best === null || m.index < best.m.index)) best = { m, rule };
    }
    if (!best) {
      out.push(rest);
      break;
    }
    if (best.m.index > 0) out.push(rest.slice(0, best.m.index));
    out.push(best.rule.render(best.m, `${keyBase}-${n++}`));
    rest = rest.slice(best.m.index + best.m[0].length);
  }
  return out;
}

/* ---------------- blocks ---------------- */

const LIST_ITEM = /^(\s*)([-*+•]|\d+[.)])\s+(.*)$/;
const isTableSep = (line: string) => /^\s*\|?\s*:?-{2,}:?\s*(\|\s*:?-{2,}:?\s*)*\|?\s*$/.test(line);
const cells = (line: string) =>
  line
    .trim()
    .replace(/^\|/, "")
    .replace(/\|$/, "")
    .split("|")
    .map((c) => c.trim());

type ListNode = { ordered: boolean; items: Array<{ text: string; children: ListNode | null }> };

/** Lines of one list (and its indented sub-items) → a tree, by indent. */
function parseList(lines: string[]): ListNode {
  const first = LIST_ITEM.exec(lines[0] ?? "");
  const baseIndent = first?.[1]?.length ?? 0;
  const root: ListNode = { ordered: /\d/.test(first?.[2] ?? ""), items: [] };
  let i = 0;
  while (i < lines.length) {
    const m = LIST_ITEM.exec(lines[i] ?? "");
    if (!m) {
      // A wrapped line: belongs to the item above.
      const last = root.items[root.items.length - 1];
      if (last) last.text += ` ${(lines[i] ?? "").trim()}`;
      i++;
      continue;
    }
    const indent = m[1]?.length ?? 0;
    if (indent > baseIndent) {
      const sub: string[] = [];
      while (i < lines.length) {
        const mm = LIST_ITEM.exec(lines[i] ?? "");
        if (mm && (mm[1]?.length ?? 0) <= baseIndent) break;
        sub.push(lines[i] ?? "");
        i++;
      }
      const last = root.items[root.items.length - 1];
      if (last) last.children = parseList(sub);
      else root.items.push({ text: "", children: parseList(sub) });
      continue;
    }
    root.items.push({ text: m[3] ?? "", children: null });
    i++;
  }
  return root;
}

function renderList(node: ListNode, key: string): ReactNode {
  const items = node.items.map((it, i) => (
    <li key={`${key}-${i}`}>
      {inline(it.text, `${key}-${i}`)}
      {it.children ? renderList(it.children, `${key}-${i}-s`) : null}
    </li>
  ));
  return node.ordered ? <ol key={key}>{items}</ol> : <ul key={key}>{items}</ul>;
}

export function Markdown({ text, size = "medium" }: { text: string; size?: "small" | "medium" }) {
  const lines = text.replace(/\r\n?/g, "\n").split("\n");
  const blocks: ReactNode[] = [];
  let i = 0;
  const key = () => `b${blocks.length}`;
  while (i < lines.length) {
    const line = lines[i] ?? "";
    // Blank line: ends the block.
    if (!line.trim()) {
      i++;
      continue;
    }
    // Fenced code.
    const fence = /^\s*(```|~~~)/.exec(line);
    if (fence) {
      const body: string[] = [];
      i++;
      while (i < lines.length && !(lines[i] ?? "").trim().startsWith(fence[1] ?? "```")) body.push(lines[i++] ?? "");
      i++;
      blocks.push(
        <pre key={key()} className={s.mdPre}>
          <code>{body.join("\n")}</code>
        </pre>,
      );
      continue;
    }
    // Heading.
    const heading = /^(#{1,6})\s+(.*?)\s*#*\s*$/.exec(line);
    if (heading) {
      // # and ## → the larger heading, ### and deeper → the smaller one (a chat answer needs only two levels).
      const level = (heading[1]?.length ?? 1) <= 2 ? 3 : 4;
      const content = inline(heading[2] ?? "", key());
      blocks.push(level === 3 ? <h3 key={key()}>{content}</h3> : <h4 key={key()}>{content}</h4>);
      i++;
      continue;
    }
    // Rule.
    if (/^\s*([-*_])(\s*\1){2,}\s*$/.test(line)) {
      blocks.push(<hr key={key()} />);
      i++;
      continue;
    }
    // Table: a header row, then a separator row.
    if (line.includes("|") && isTableSep(lines[i + 1] ?? "")) {
      const head = cells(line);
      const rows: string[][] = [];
      i += 2;
      while (i < lines.length && (lines[i] ?? "").includes("|") && (lines[i] ?? "").trim()) rows.push(cells(lines[i++] ?? ""));
      const k = key();
      blocks.push(
        <div key={k} className={s.mdTableWrap}>
          <table>
            <thead>
              <tr>
                {head.map((h, c) => (
                  <th key={c}>{inline(h, `${k}-h${c}`)}</th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((r, ri) => (
                <tr key={ri}>
                  {head.map((_, c) => (
                    <td key={c}>{inline(r[c] ?? "", `${k}-${ri}-${c}`)}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>,
      );
      continue;
    }
    // Quote.
    if (/^\s*>/.test(line)) {
      const body: string[] = [];
      while (i < lines.length && /^\s*>/.test(lines[i] ?? "")) body.push((lines[i++] ?? "").replace(/^\s*>\s?/, ""));
      blocks.push(
        <blockquote key={key()}>
          <Markdown text={body.join("\n")} size={size} />
        </blockquote>,
      );
      continue;
    }
    // List (with indented sub-items and wrapped lines).
    if (LIST_ITEM.test(line)) {
      const body: string[] = [];
      while (i < lines.length) {
        const l = lines[i] ?? "";
        if (!l.trim()) {
          // A blank line ends the list unless the next line is another item.
          if (LIST_ITEM.test(lines[i + 1] ?? "")) {
            i++;
            continue;
          }
          break;
        }
        if (!LIST_ITEM.test(l) && !/^\s{2,}\S/.test(l) && body.length > 0 && !/^\s/.test(l)) break;
        body.push(l);
        i++;
      }
      blocks.push(renderList(parseList(body), key()));
      continue;
    }
    // Paragraph: consecutive plain lines, kept as line breaks.
    const para: string[] = [];
    while (i < lines.length) {
      const l = lines[i] ?? "";
      if (!l.trim() || /^\s*(```|~~~|#{1,6}\s|>)/.test(l) || LIST_ITEM.test(l) || (l.includes("|") && isTableSep(lines[i + 1] ?? ""))) break;
      para.push(l.trim());
      i++;
    }
    const k = key();
    blocks.push(
      <p key={k}>
        {para.flatMap((p, pi) => (pi === 0 ? inline(p, `${k}-${pi}`) : [<br key={`${k}-br${pi}`} />, ...inline(p, `${k}-${pi}`)]))}
      </p>,
    );
  }
  return (
    <div className={s.md} style={size === "small" ? { fontSize: "var(--fs-small)", lineHeight: "var(--lh-small)" } : undefined}>
      {blocks}
    </div>
  );
}
