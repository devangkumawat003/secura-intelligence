import Link from "next/link";
import type { ReactNode } from "react";
import { kitStyles as s } from "@/shared/kit";
import doc from "./kundli.module.css";

/**
 * A small, safe Markdown renderer for the Kundli document (owner decision 3):
 * headings, paragraphs, bullet and numbered lists, pipe tables, **bold**,
 * [links](https://…) and the `[page:<uuid>]` citations, which link to the
 * saved page. No HTML is passed through. Server-friendly (no client code).
 */

const INLINE = /(\*\*[^*]+\*\*|\[page:[0-9a-f-]{36}\]|\[[^\]]+\]\((https?:\/\/[^)\s]+)\))/gi;

export function inline(text: string, keyBase: string): ReactNode[] {
  const out: ReactNode[] = [];
  let last = 0;
  let i = 0;
  for (const m of text.matchAll(INLINE)) {
    const at = m.index ?? 0;
    if (at > last) out.push(text.slice(last, at));
    const tok = m[0];
    const key = `${keyBase}-${i++}`;
    if (tok.startsWith("**")) out.push(<strong key={key}>{tok.slice(2, -2)}</strong>);
    else if (/^\[page:/i.test(tok)) {
      const id = tok.slice(6, -1);
      out.push(
        <Link key={key} href={`/pages/${id}`} className={s.small}>
          source
        </Link>,
      );
    } else {
      const label = tok.slice(1, tok.indexOf("]("));
      out.push(
        <a key={key} href={m[2]} target="_blank" rel="noreferrer noopener">
          {label}
        </a>,
      );
    }
    last = at + tok.length;
  }
  if (last < text.length) out.push(text.slice(last));
  return out;
}

const cells = (line: string) =>
  line
    .trim()
    .replace(/^\|/, "")
    .replace(/\|$/, "")
    .split("|")
    .map((c) => c.trim());

export function KundliMarkdown({ markdown, idPrefix = "k" }: { markdown: string; idPrefix?: string }) {
  const lines = markdown.split("\n");
  const blocks: ReactNode[] = [];
  let i = 0;
  let n = 0;
  const key = () => `${idPrefix}-${n++}`;
  while (i < lines.length) {
    const line = lines[i] ?? "";
    if (line.trim() === "") {
      i++;
      continue;
    }
    const h = /^(#{1,6})\s+(.*)$/.exec(line);
    if (h) {
      const level = (h[1] ?? "#").length;
      const text = h[2] ?? "";
      blocks.push(level <= 3 ? <h3 key={key()} className={doc.subhead}>{inline(text, `h${n}`)}</h3> : <p key={key()} className={doc.minorHead}><strong>{inline(text, `h${n}`)}</strong></p>);
      i++;
      continue;
    }
    if (/^\s*\|/.test(line)) {
      const rows: string[][] = [];
      while (i < lines.length && /^\s*\|/.test(lines[i] ?? "")) {
        const l = lines[i] ?? "";
        if (!/^\s*\|?\s*:?-{2,}/.test(l)) rows.push(cells(l));
        i++;
      }
      const [head, ...body] = rows;
      const k = key();
      blocks.push(
        <div key={k} className={`${s.tableWrap} ${doc.tableBlock}`}>
          <table className={s.table}>
            {head ? (
              <thead>
                <tr>
                  {head.map((c, j) => (
                    <th key={j} scope="col">
                      {inline(c, `${k}-h${j}`)}
                    </th>
                  ))}
                </tr>
              </thead>
            ) : null}
            <tbody>
              {body.map((r, ri) => (
                <tr key={ri}>
                  {r.map((c, j) => (
                    <td key={j}>{inline(c, `${k}-${ri}-${j}`)}</td>
                  ))}
                </tr>
              ))}
            </tbody>
          </table>
        </div>,
      );
      continue;
    }
    const bullet = /^\s*([-*•]|\d+[.)])\s+/;
    if (bullet.test(line)) {
      const ordered = /^\s*\d+[.)]/.test(line);
      const items: string[] = [];
      while (i < lines.length && bullet.test(lines[i] ?? "")) {
        items.push((lines[i] ?? "").replace(bullet, ""));
        i++;
      }
      const k = key();
      const Tag = ordered ? "ol" : "ul";
      blocks.push(
        <Tag key={k}>
          {items.map((it, j) => (
            <li key={j}>{inline(it, `${k}-${j}`)}</li>
          ))}
        </Tag>,
      );
      continue;
    }
    const para: string[] = [];
    while (i < lines.length && (lines[i] ?? "").trim() !== "" && !/^(#{1,6})\s|^\s*\||^\s*([-*•]|\d+[.)])\s+/.test(lines[i] ?? "")) {
      para.push((lines[i] ?? "").trim());
      i++;
    }
    const k = key();
    blocks.push(<p key={k}>{inline(para.join(" "), k)}</p>);
  }
  return <div className={doc.prose}>{blocks}</div>;
}

export type KundliSection = { title: string; body: string };

/**
 * Split a Kundli into its `## ` sections. The Dock Radar Kundli numbers its
 * nine sections (`## 1. Executive Summary` … `## 9. <Country> Presence`); the
 * returned `numbered` says so, so the page can show the standard names.
 */
export function splitKundli(markdown: string): { sections: KundliSection[]; numbered: boolean } {
  const sections: KundliSection[] = [];
  let current: KundliSection | null = null;
  for (const line of markdown.split("\n")) {
    const h = /^##\s+(.*)$/.exec(line);
    if (h) {
      current = { title: (h[1] ?? "").trim(), body: "" };
      sections.push(current);
    } else if (current) current.body += `${line}\n`;
  }
  const numbered = sections.length > 0 && sections.every((sec) => /^\d+\.\s/.test(sec.title));
  return { sections, numbered };
}
