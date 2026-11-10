/**
 * Sources that are not web pages (S-local-11): pasted text, an uploaded file
 * or a team note. They get an internal address so the natural key
 * (normalised URL + content hash) still dedupes: the same text twice is the
 * same item. Pure; the DB checks the same shape.
 */
export const CAPTURE_KINDS = ["web", "pasted_text", "file", "team_note", "crm"] as const;
export type CaptureKind = (typeof CAPTURE_KINDS)[number];
export type NonWebCaptureKind = Exclude<CaptureKind, "web">;

/** `secura://<kind>/<content_hash>`: url and normalized_url of a non-web item. */
export function internalSourceAddress(kind: NonWebCaptureKind, contentHash: string): string {
  return `secura://${kind}/${contentHash}`;
}

export function isInternalSourceAddress(url: string): boolean {
  return url.startsWith("secura://");
}

/**
 * The ~30 characters around a match, as add_mention stores them (FR-SIG-2),
 * so the name can be found again on the saved text.
 */
export function mentionContext(text: string, start: number, end: number, width = 30): { prefix: string; suffix: string } {
  return { prefix: text.slice(Math.max(0, start - width), start), suffix: text.slice(end, end + width) };
}
