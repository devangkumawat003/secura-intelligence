/**
 * ROT47-scrambled paywall text (ported from Dock Radar 2.0's `deobfuscate`, 12 Nov 2026).
 *
 * Lee Enterprises / BLOX CMS sites (pantagraph.com and other TownNews sites) ship paywalled paragraphs ROT47-encoded
 * ("kAm%96 56A2CE>6?E …k^Am" = "<p>The department …</p>") and decode them in the browser. A plain fetch saves the
 * scrambled text, and a reader then quotes nonsense.
 *
 * - `decodeScrambledLines(text)`: decodes only lines that are ROT47 runs (few letters, and readable words once
 *   decoded), drops the decoded <p>/<a>/<div> markup, and leaves every other line byte-for-byte as it was. Used by
 *   the page-cleaning step before the text is hashed and saved (evidence).
 * - `isScrambledText(quote)`: the evidence guard. A quote that is not readable language (a ROT47 run, or a long
 *   ASCII string under 35% letters) is never kept (extraction answer check). Non-Latin scripts have few ASCII
 *   characters and are never flagged.
 * Pure, client-safe.
 */

const LO = 33;
const HI = 126;
const COMMON = new Set(
  "the of and to a in is for on that with as by at it was said be are from has have will its this an or not but they their police department drone drones city".split(" "),
);
/** Markdown escapes a scraper adds ("\]" for "]"). */
const ESCAPE = /\\([!-~])/g;
const TAG = /<[^<>]{0,400}>/g;
/** "<p>", "</p>", "<div>", "<a href=" encoded. */
const BLOX = /kA(?:m|\s)|k\^Am|k5:Gm|k2 9C67l/;
const PLAIN_TOKEN = /^[“"'(]*[A-Za-z][A-Za-z'’-]*[.,;:!?”"')]*$/;

/** ROT47 over the printable ASCII range; every other character is kept. Its own inverse. */
export function rot47(s: string): string {
  let out = "";
  for (const c of s) {
    const code = c.codePointAt(0) ?? 0;
    out += code >= LO && code <= HI ? String.fromCharCode(LO + ((code + 14) % 94)) : c;
  }
  return out;
}

const asciiChars = (s: string) => [...s].filter((c) => {
  const code = c.codePointAt(0) ?? 0;
  return code >= LO && code <= HI;
});

function letterRatio(s: string): number {
  const a = asciiChars(s);
  return a.length ? a.filter((c) => /[A-Za-z]/.test(c)).length / a.length : 1;
}

const tokens = (s: string) => s.trim().split(/\s+/).filter(Boolean);

/** Letter ratio, common-word hits, share of tokens that are plain words, vowel share of letters. */
function readableScore(s: string): { lr: number; common: number; plain: number; vowels: number } {
  const toks = tokens(s);
  const letters = (s.match(/[A-Za-z]+/g) ?? []).join("");
  const plain = toks.length ? toks.filter((t) => PLAIN_TOKEN.test(t)).length / toks.length : 0;
  const vowels = letters.length ? [...letters].filter((c) => "aeiouAEIOU".includes(c)).length / letters.length : 0;
  const common = toks.filter((t) => COMMON.has(t.replace(/^\W+|\W+$/g, "").toLowerCase())).length;
  return { lr: letterRatio(s), common, plain, vowels };
}

const unescape = (line: string) => line.replace(/\s+$/, "").replace(/\\+$/, "").replace(ESCAPE, "$1");

/** The decoded text of a ROT47 line, else null. Normal text never decodes: it already reads, and its ROT47 does not. */
function decodeLine(line: string): string | null {
  const raw = unescape(line);
  if (tokens(raw).length < 3) return null;
  const before = readableScore(raw);
  const blox = BLOX.test(raw);
  if (before.lr > 0.6 && !blox) return null;
  // ROT47 output is ASCII: a Cyrillic, Greek or CJK line is never ROT47.
  const nonSpace = raw.replace(/\s/g, "");
  if (asciiChars(raw).length < 0.85 * [...nonSpace].length) return null;
  const text = rot47(raw)
    .replace(TAG, " ")
    .replace(/\s+/g, " ")
    .replace(/\s+([.,;:!?”])/g, "$1")
    .trim();
  const after = readableScore(text);
  if (tokens(text).length < 3 || after.lr < 0.7 || after.plain < 0.6 || after.vowels < 0.25 || after.vowels > 0.6) return null;
  if (after.lr - before.lr < 0.2 || after.plain <= before.plain) return null;
  if (after.common < 2 && !blox) return null;
  return text;
}

/** The text with every ROT47 line decoded; all other lines unchanged. Idempotent on decoded text. */
export function decodeScrambledLines(text: string): string {
  if (!text) return text;
  return text
    .split("\n")
    .map((line) => (line.trim() ? (decodeLine(line) ?? line) : line))
    .join("\n");
}

/** How many lines `decodeScrambledLines` would change. */
export const scrambledLineCount = (text: string): number => text.split("\n").filter((l) => l.trim() && decodeLine(l) !== null).length;

/** True when a quote is not readable language: a ROT47 run, or a long ASCII string under 35% letters. */
export function isScrambledText(quote: string): boolean {
  const q = quote.trim();
  if (!q) return false;
  if (decodeLine(q) !== null) return true;
  const a = asciiChars(q);
  return a.length >= 30 && a.length >= 0.5 * [...q.replace(/ /g, "")].length && letterRatio(q) < 0.35;
}
