/**
 * Did the page save properly? (docs/design/collectors.md › Health checks A.)
 * A saved text that is too short, or that is mostly a cookie wall, a
 * JavaScript notice or a paywall, is flagged "This page may not have saved
 * properly" so a person looks at it and the feed counts it. Pure.
 */
export const READABILITY_MIN_CHARS = 200;

/** Lower-cased markers in several languages; a short page with one of them is flagged. */
export const UNREADABLE_MARKERS = [
  "enable javascript",
  "javascript is required",
  "javascript to run this app",
  "please enable cookies",
  "accept all cookies",
  "we use cookies",
  "subscribe to read",
  "subscribe to continue",
  "sign in to read",
  "log in to read",
  "this content is for subscribers",
  "access denied",
  "403 forbidden",
  "404 not found",
  "page not found",
  "are you a robot",
  "verify you are human",
  "checking your browser",
  "aktiver javascript",
  "aktivieren sie javascript",
  "activez javascript",
  "activa javascript",
  "ative o javascript",
] as const;

export type Readability = { readable: boolean; note: string | null; chars: number };

export function readability(text: string): Readability {
  const t = text.trim();
  const chars = t.length;
  const lower = t.toLowerCase();
  const hit = UNREADABLE_MARKERS.find((m) => lower.includes(m));
  if (chars < READABILITY_MIN_CHARS) {
    return { readable: false, note: hit ? `Only ${chars} characters, and the page says "${hit}".` : `Only ${chars} characters of text were saved.`, chars };
  }
  // A marker on a long page is normal (a cookie banner above an article); flag only when the page is short-ish.
  if (hit && chars < 1500) return { readable: false, note: `The saved text says "${hit}" and holds little else (${chars} characters).`, chars };
  return { readable: true, note: null, chars };
}
