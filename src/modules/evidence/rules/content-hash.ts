import { createHash } from "node:crypto";

/**
 * FR-SRC-13: the content hash for "same page, same content" (FR-SRC-5, 9.4)
 * is taken from the cleaned main text, so whitespace and line-ending changes
 * do not create a new source_item version. Extracting the main text from HTML
 * (dropping furniture) happens before this, in the collector (P4).
 * Cleaning: Unicode NFKC; CRLF/CR → LF; runs of spaces, tabs and NBSP → one
 * space; each line trimmed; 3+ newlines → 2 (one blank line); trimmed.
 */

/** Horizontal whitespace collapsed to one space (NFKC already maps most of these). */
const HORIZONTAL_SPACE = /[ \t\f\v   -   　]+/g;

export function cleanText(text: string): string {
  return text
    .normalize("NFKC")
    .replace(/\r\n?/g, "\n")
    .replace(HORIZONTAL_SPACE, " ")
    .split("\n")
    .map((line) => line.trim())
    .join("\n")
    .replace(/\n{3,}/g, "\n\n")
    .trim();
}

/** sha256 (hex) of `cleanText(text)`. */
export function contentHash(text: string): string {
  return createHash("sha256").update(cleanText(text), "utf8").digest("hex");
}
