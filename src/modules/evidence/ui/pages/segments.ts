/**
 * Pure helpers for the saved-page viewer (QuoteHighlighter, docs/design.md §4.2).
 * The snapshot is rendered as paragraphs of text spans that carry their
 * offset in the snapshot text, so a DOM selection maps back to exact offsets.
 */

export type HighlightRange = { id: string; start: number; end: number };

/** A run of text [start, end) covered by the same set of highlights (ids, in input order). */
export type Segment = { start: number; end: number; ids: string[] };
export type Paragraph = { start: number; end: number; segments: Segment[] };

/** Splits text at blank lines; offsets stay those of the full text. */
export function splitParagraphs(text: string): { start: number; end: number }[] {
  const out: { start: number; end: number }[] = [];
  const re = /\n{2,}/g;
  let at = 0;
  for (let m = re.exec(text); m; m = re.exec(text)) {
    if (m.index > at) out.push({ start: at, end: m.index });
    at = m.index + m[0].length;
  }
  if (at < text.length) out.push({ start: at, end: text.length });
  return out;
}

/** Paragraphs → segments, cut at every highlight boundary. Overlaps keep every covering id. */
export function buildParagraphs(text: string, ranges: readonly HighlightRange[]): Paragraph[] {
  const valid = ranges.filter((r) => r.start >= 0 && r.end <= text.length && r.end > r.start);
  return splitParagraphs(text).map((p) => {
    const cuts = new Set<number>([p.start, p.end]);
    for (const r of valid) {
      if (r.start > p.start && r.start < p.end) cuts.add(r.start);
      if (r.end > p.start && r.end < p.end) cuts.add(r.end);
    }
    const points = [...cuts].sort((a, b) => a - b);
    const segments: Segment[] = [];
    for (let i = 0; i < points.length - 1; i++) {
      const start = points[i] ?? 0;
      const end = points[i + 1] ?? start;
      if (end <= start) continue;
      const ids = valid.filter((r) => r.start < end && r.end > start).map((r) => r.id);
      segments.push({ start, end, ids });
    }
    return { start: p.start, end: p.end, segments };
  });
}

export const CONTEXT_CHARS = 30;

export type SelectionSlice = { start: number; end: number; rawText: string; prefix: string; suffix: string };

/**
 * A selection [start, end) in the snapshot → the mention text (trimmed) with
 * ~30 characters of prefix and suffix (FR-SIG-2 anchors). Null if empty.
 */
export function sliceSelection(text: string, start: number, end: number, contextChars = CONTEXT_CHARS): SelectionSlice | null {
  let s = Math.max(0, Math.min(start, end));
  let e = Math.min(text.length, Math.max(start, end));
  while (s < e && /\s/.test(text[s] ?? "")) s++;
  while (e > s && /\s/.test(text[e - 1] ?? "")) e--;
  if (e <= s) return null;
  return {
    start: s,
    end: e,
    rawText: text.slice(s, e),
    prefix: text.slice(Math.max(0, s - contextChars), s),
    suffix: text.slice(e, e + contextChars),
  };
}
