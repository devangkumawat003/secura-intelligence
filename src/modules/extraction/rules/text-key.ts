/**
 * S-local-70: the key of a text in `text_translation`. The same words always give the same key, however they
 * were spaced or composed: Unicode NFKC, trimmed, runs of whitespace collapsed to one space. Case and accents are
 * kept (they change meaning in some languages). The server hashes this with sha256.
 */
export function normalizeForKey(text: string): string {
  return text.normalize("NFKC").replace(/\s+/g, " ").trim();
}

/** Texts worth translating: at least two letters, not a bare number, date, code or address. */
export function worthTranslating(text: string): boolean {
  const t = normalizeForKey(text);
  if (t.length < 3) return false;
  if (/^(https?:\/\/|www\.)\S+$/i.test(t)) return false;
  return (t.match(/\p{L}/gu) ?? []).length >= 2;
}
