/**
 * Bid documents (S-local-21): our own work files, not evidence. Accepted by
 * their first bytes (PDF, PNG, JPEG) or, for Office files (zip), by the
 * Office part the archive holds. Pure.
 */
export const BID_DOC_MAX_BYTES = 15 * 1024 * 1024;

export const BID_DOC_TYPES = {
  pdf: "application/pdf",
  docx: "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
  xlsx: "application/vnd.openxmlformats-officedocument.spreadsheetml.sheet",
  pptx: "application/vnd.openxmlformats-officedocument.presentationml.presentation",
  png: "image/png",
  jpg: "image/jpeg",
} as const;
export type BidDocExt = keyof typeof BID_DOC_TYPES;

const starts = (b: Uint8Array, sig: readonly number[]) => sig.every((x, i) => b[i] === x);
function has(b: Uint8Array, marker: string): boolean {
  const m = new TextEncoder().encode(marker);
  outer: for (let i = 0; i + m.length <= b.length; i++) {
    for (let j = 0; j < m.length; j++) if (b[i + j] !== m[j]) continue outer;
    return true;
  }
  return false;
}

export function detectBidDoc(bytes: Uint8Array): BidDocExt | null {
  if (starts(bytes, [0x25, 0x50, 0x44, 0x46])) return "pdf";
  if (starts(bytes, [0x89, 0x50, 0x4e, 0x47])) return "png";
  if (starts(bytes, [0xff, 0xd8, 0xff])) return "jpg";
  if (starts(bytes, [0x50, 0x4b, 0x03, 0x04])) {
    if (has(bytes, "word/")) return "docx";
    if (has(bytes, "xl/")) return "xlsx";
    if (has(bytes, "ppt/")) return "pptx";
  }
  return null;
}
