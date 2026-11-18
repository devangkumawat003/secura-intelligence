/**
 * FR-SIG-6 / 9.13 "quote or nothing" (port of Voyager's `quoteInDoc` idea,
 * PRD 20.3): AI evidence is kept only if its quote appears in the saved
 * snapshot after normalising both sides:
 * - Unicode NFKC (accents are kept; matching stays case-sensitive);
 * - curly and prime quote marks → straight `'` and `"`; soft hyphens removed;
 * - hyphenation across a line break joined ("opera-\ntional" → "operational");
 * - every whitespace run (incl. NBSP and newlines) → one space; trimmed.
 * Offsets returned are in the ORIGINAL page text, so the app can highlight it.
 * Snapshots live in Storage, so the check runs in the app before
 * `add_evidence()`: the fact form (`claims/server/write/steps.ts`
 * `quoteOnPage`), date words (`wordsOnPage`) and, later, the AI writer.
 */

export type NormalizedText = {
  normalized: string;
  /** map[i] = index in the original text of normalized char i. */
  map: number[];
};

export type QuoteCheckInput = {
  pageText: string;
  quote: string;
  /** ~30 chars before the quote (FR-SIG-2); used to pick among repeats. */
  prefix?: string;
  /** ~30 chars after the quote (FR-SIG-2). */
  suffix?: string;
};

export type QuoteCheckResult =
  | { found: false; reason: "empty_quote" | "not_found" }
  | {
      found: true;
      /** Offsets in the original pageText: pageText.slice(start, end) is the match. */
      start: number;
      end: number;
      occurrences: number;
      /** True when every given prefix/suffix matched around the chosen occurrence (vacuously true with none). */
      contextMatched: boolean;
    };

const SINGLE_QUOTES = new Set(["‘", "’", "‚", "‛", "′"]);
const DOUBLE_QUOTES = new Set(["“", "”", "„", "‟", "″", "«", "»"]);
const SOFT_HYPHEN = "­";
const HYPHENS = new Set(["-", "‐"]);
const LINE_BREAK = /[\n\r\u2028\u2029\u0085]/;
const WHITESPACE = /\s/;
const LETTER = /\p{L}/u;
/** A base character with its combining marks, so NFKC never spans two segments. */
const SEGMENT = /\P{M}\p{M}*|\p{M}+/gu;

/** One normalized char with the original span [start, end) it came from. */
type Ch = { c: string; start: number; end: number };

/**
 * How a hyphen at a line break is treated. `drop` joins the word halves
 * ("opera-\ntional" → "operational"); `keep` keeps the hyphen and drops the
 * break ("drone-\nbased" → "drone-based") for real compound words.
 */
type HyphenMode = "drop" | "keep";

const straightQuote = (c: string) => (SINGLE_QUOTES.has(c) ? "'" : DOUBLE_QUOTES.has(c) ? '"' : c);

function toChars(text: string): Ch[] {
  const out: Ch[] = [];
  for (const m of text.matchAll(SEGMENT)) {
    const start = m.index;
    const end = start + m[0].length;
    // Quote marks are mapped before NFKC, which would split ″ into two primes.
    for (const c of [...m[0]].map(straightQuote).join("").normalize("NFKC")) {
      if (c === SOFT_HYPHEN) continue;
      // One entry per UTF-16 unit: the search indexes the joined string in units, so an emoji
      // (two units) as one entry shifted every later offset (an event name saved as "i", 18 Nov 2026).
      for (const unit of straightQuote(c).split("")) out.push({ c: unit, start, end });
    }
  }
  return out;
}

/** Index after a whitespace run starting at i that contains a line break, or -1. */
function lineBreakRunEnd(chars: readonly Ch[], i: number): number {
  let j = i;
  let sawBreak = false;
  for (let ch = chars[j]; ch && WHITESPACE.test(ch.c); ch = chars[++j]) {
    if (LINE_BREAK.test(ch.c)) sawBreak = true;
  }
  return sawBreak ? j : -1;
}

function normalizeChars(text: string, mode: HyphenMode): Ch[] {
  const chars = toChars(text);
  const out: Ch[] = [];
  for (let i = 0; i < chars.length; i++) {
    const ch = chars[i];
    if (!ch) continue;

    // Hyphenation: letter + hyphen + whitespace with a line break + letter.
    const prev = chars[i - 1];
    if (HYPHENS.has(ch.c) && prev && LETTER.test(prev.c)) {
      const after = lineBreakRunEnd(chars, i + 1);
      const next = after === -1 ? undefined : chars[after];
      if (next && LETTER.test(next.c)) {
        if (mode === "keep") out.push({ c: "-", start: ch.start, end: ch.end });
        i = after - 1; // continue at the letter after the break
        continue;
      }
    }

    if (WHITESPACE.test(ch.c)) {
      const last = out[out.length - 1];
      if (last && last.c !== " ") out.push({ c: " ", start: ch.start, end: ch.end });
      continue;
    }
    out.push(ch);
  }
  if (out[out.length - 1]?.c === " ") out.pop();
  return out;
}

const join = (chars: readonly Ch[]) => chars.map((ch) => ch.c).join("");

/** FR-SIG-6 normalisation with a map back to the original text. */
export function normalizeForMatch(text: string): NormalizedText {
  const chars = normalizeChars(text, "drop");
  return { normalized: join(chars), map: chars.map((ch) => ch.start) };
}

function allIndexes(haystack: string, needle: string): number[] {
  const found: number[] = [];
  for (let i = haystack.indexOf(needle); i !== -1; i = haystack.indexOf(needle, i + 1)) found.push(i);
  return found;
}

function search(input: QuoteCheckInput, mode: HyphenMode): QuoteCheckResult {
  const page = normalizeChars(input.pageText, mode);
  const text = join(page);
  const quote = join(normalizeChars(input.quote, mode));
  const prefix = input.prefix ? join(normalizeChars(input.prefix, mode)) : "";
  const suffix = input.suffix ? join(normalizeChars(input.suffix, mode)) : "";

  const hits = allIndexes(text, quote);
  if (hits.length === 0) return { found: false, reason: "not_found" };

  const wanted = (prefix ? 1 : 0) + (suffix ? 1 : 0);
  let best = { at: hits[0] ?? 0, score: -1 };
  for (const at of hits) {
    let score = 0;
    if (prefix && text.slice(0, at).trimEnd().endsWith(prefix)) score += 1;
    if (suffix && text.slice(at + quote.length).trimStart().startsWith(suffix)) score += 1;
    if (score > best.score) best = { at, score };
  }

  const first = page[best.at];
  const last = page[best.at + quote.length - 1];
  // Both exist: the quote is non-empty and occurs at best.at in the joined text.
  if (!first || !last) return { found: false, reason: "not_found" };
  return {
    found: true,
    start: first.start,
    end: last.end,
    occurrences: hits.length,
    contextMatched: best.score === wanted,
  };
}

/**
 * Finds `quote` in `pageText` after normalising both. With several
 * occurrences, prefers the one whose surrounding text matches prefix/suffix.
 * Tries joined hyphenation first, then kept hyphens (compound words).
 */
export function checkQuote(input: QuoteCheckInput): QuoteCheckResult {
  if (normalizeForMatch(input.quote).normalized === "") return { found: false, reason: "empty_quote" };
  const joined = search(input, "drop");
  return joined.found ? joined : search(input, "keep");
}
