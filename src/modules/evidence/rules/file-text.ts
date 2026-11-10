/**
 * Uploaded files as sources (S-local-11, owner decision 9): which file types
 * we accept, how we recognise them (by their first bytes, never by the name
 * alone) and how the text pulled out of them is tidied before it is saved.
 * Pure: no I/O. The DB CHECK on source_item.file_type allows the same list.
 */

export const FILE_TYPES = [
  "application/pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "image/png",
  "image/jpeg",
  "text/plain",
] as const;
export type FileType = (typeof FILE_TYPES)[number];

/** 15 MB: the largest file we take. */
export const MAX_FILE_BYTES = 15 * 1024 * 1024;

/** Types we can read text from today; images wait for AI reading. */
export const TEXT_FILE_TYPES: readonly FileType[] = [
  "application/pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  "text/plain",
];

/** The `accept` list for a file input. */
export const FILE_ACCEPT = ".pdf,.docx,.txt,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document,text/plain";

const EXTENSIONS: Record<FileType, string> = {
  "application/pdf": "pdf",
  "application/vnd.openxmlformats-officedocument.wordprocessingml.document": "docx",
  "image/png": "png",
  "image/jpeg": "jpg",
  "text/plain": "txt",
};

export function fileExtension(type: FileType): string {
  return EXTENSIONS[type];
}

const startsWith = (bytes: Uint8Array, sig: readonly number[], offset = 0) =>
  bytes.length >= offset + sig.length && sig.every((b, i) => bytes[offset + i] === b);

const PDF = [0x25, 0x50, 0x44, 0x46, 0x2d]; // %PDF-
const ZIP = [0x50, 0x4b, 0x03, 0x04]; // PK\3\4
const PNG = [0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a];
const JPEG = [0xff, 0xd8, 0xff];
const UTF8_BOM = [0xef, 0xbb, 0xbf];
const DOCX_MARKER = Array.from("word/document.xml", (c) => c.charCodeAt(0));

function contains(bytes: Uint8Array, needle: readonly number[]): boolean {
  const first = needle[0];
  outer: for (let i = bytes.indexOf(first ?? 0); i !== -1 && i <= bytes.length - needle.length; i = bytes.indexOf(first ?? 0, i + 1)) {
    for (let j = 1; j < needle.length; j++) if (bytes[i + j] !== needle[j]) continue outer;
    return true;
  }
  return false;
}

/** Plain text: valid UTF-8 with no control characters other than tab, newline, carriage return and form feed. */
function isPlainText(bytes: Uint8Array): boolean {
  if (bytes.length === 0) return false;
  let text: string;
  try {
    text = new TextDecoder("utf-8", { fatal: true }).decode(bytes);
  } catch {
    return false;
  }
  return !/[\u0000-\u0008\u000B\u000E-\u001F\u007F]/.test(text);
}

/**
 * The file's real type from its first bytes: %PDF, a zip that contains
 * word/document.xml (DOCX), PNG, JPEG, or UTF-8 plain text. Anything else
 * (another zip such as .xlsx, an old .doc, an executable…) → null.
 */
export function detectFileType(bytes: Uint8Array): FileType | null {
  if (startsWith(bytes, PDF)) return "application/pdf";
  if (startsWith(bytes, PNG)) return "image/png";
  if (startsWith(bytes, JPEG)) return "image/jpeg";
  if (startsWith(bytes, ZIP)) return contains(bytes, DOCX_MARKER) ? "application/vnd.openxmlformats-officedocument.wordprocessingml.document" : null;
  if (startsWith(bytes, UTF8_BOM)) return isPlainText(bytes.subarray(3)) ? "text/plain" : null;
  return isPlainText(bytes) ? "text/plain" : null;
}

/**
 * Tidy text pulled out of a file before it is saved: line endings to \n,
 * control characters dropped, words split across a line break with a hyphen
 * joined again ("opera-\ntions" → "operations"; only between lower-case
 * letters, so "DJI-\nDock" stays), and lines that are only a page number
 * removed. Whitespace is collapsed later by cleanText.
 */
export function tidyExtractedText(text: string): string {
  return (
    text
      .replace(/\r\n?/g, "\n")
      .replace(/[\u0000-\u0008\u000B\u000E-\u001F\u007F]/g, "")
      .replace(/\f/g, "\n")
      .replace(/(\p{Ll})-[ \t]*\n[ \t]*(\p{Ll})/gu, "$1$2")
      .split("\n")
      .filter((line) => !/^\s*(page\s+)?\d{1,4}(\s*(\/|of)\s*\d{1,4})?\s*$/i.test(line))
      .join("\n")
      .trim()
  );
}

/** Too little text to be worth saving (a scan or a photo with a stray letter or two). */
export function hasReadableText(text: string): boolean {
  return text.replace(/\s+/g, "").length >= 20;
}

/** The title for a saved file: its name without folders, at most 200 characters. */
export function fileTitle(fileName: string): string {
  const base = fileName.split(/[\\/]/).pop()?.trim() ?? "";
  return (base || "Uploaded file").slice(0, 200);
}
