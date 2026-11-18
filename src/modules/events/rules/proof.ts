/**
 * S-local-63: the words that prove an event appearance. When research gives no words for an appearance, the loaders
 * and the backfill take the words around the person's name on their page: the line holding the name (a speaker
 * list's next line too when the name stands almost alone, since the role usually follows), at most `before` chars
 * before and `after` chars after the name, whitespace collapsed. The result is always text from the page, so
 * `checkQuote` finds it (it normalises whitespace the same way).
 */
export function wordsAroundName(text: string, start: number, end: number, opts: { before?: number; after?: number } = {}): string {
  const before = opts.before ?? 160;
  const after = opts.after ?? 200;
  if (start < 0 || end > text.length || start >= end) return "";
  let from = text.lastIndexOf("\n", start - 1) + 1;
  from = Math.max(from, start - before);
  let to = text.indexOf("\n", end);
  if (to === -1) to = text.length;
  const line = text.slice(from, to).trim();
  // A name alone on its line ("Jan Jansen" then "Drone lead, Politie"): add the next non-empty line.
  if (line.length < (end - start) + 25 && to < text.length) {
    const rest = text.slice(to + 1);
    const skip = rest.length - rest.trimStart().length;
    const next = rest.indexOf("\n", skip);
    to = to + 1 + (next === -1 ? rest.length : next);
  }
  to = Math.min(to, end + after);
  // Never cut a word in half at either edge.
  while (from > 0 && from < start && /\S/.test(text[from - 1] ?? "") && /\S/.test(text[from] ?? "")) from++;
  while (to < text.length && to > end && /\S/.test(text[to] ?? "") && /\S/.test(text[to - 1] ?? "")) to--;
  return text.slice(from, to).replace(/\s+/g, " ").trim();
}
