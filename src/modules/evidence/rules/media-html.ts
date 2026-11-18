import { parseHTML } from "linkedom";
import { findHtmlMediaInDocument, type MediaCandidate, type MediaDoc } from "./media";

/** Candidates from raw HTML (parses it with linkedom; server and tests only, kept out of the client-safe index). */
export function findHtmlMedia(html: string, pageUrl: string): MediaCandidate[] {
  const { document } = parseHTML(html);
  return findHtmlMediaInDocument(document as unknown as MediaDoc, pageUrl);
}
