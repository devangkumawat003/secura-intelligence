/**
 * One Unicode-aware fold for comparing names and words (ported from Dock Radar 2.0's `namefold`, 12 Nov 2026).
 *
 * The old fold kept only `[a-z0-9]`, so a Greek, Cyrillic or other non-Latin name folded to "" and two different
 * names compared equal ("" == ""). We hold el, bg, sr-Cyrl, uk and tr accounts.
 *
 * - NFKC (full-width → ASCII), lower case, Greek final sigma → σ.
 * - Accents are dropped from Latin and Greek letters only ("Tecnologías" = "tecnologias", "Αστυνομία" =
 *   "ΑΣΤΥΝΟΜΙΑ": Greek drops its accents in capitals). Cyrillic and every other script keep their letters whole
 *   ("й" stays "й", "ї" stays "ї"). This is what the database's `unaccent` does (checked on dev, 18 Nov 2026).
 * - A few Latin letters with no decomposition are spelled out (ø → o, æ → ae, ß → ss, ł → l, ı → i …), as `unaccent`.
 * - Letters, digits and marks of every script are kept; anything else is one space.
 * - A non-empty name never folds to "": a name made only of symbols keeps its written form (lower case, one space).
 * Pure, client-safe.
 */

/** Latin (and Greek final sigma) letters that Unicode does not decompose; lower case only. */
const SPECIAL: Readonly<Record<string, string>> = {
  ø: "o",
  æ: "ae",
  œ: "oe",
  ß: "ss",
  ł: "l",
  đ: "d",
  ð: "d",
  þ: "th",
  ħ: "h",
  ı: "i",
  ŀ: "l",
  ŧ: "t",
  ς: "σ",
};

const STRIP_ACCENTS_OF = /^[\p{Script=Latin}\p{Script=Greek}]/u;
const NONSPACING_MARK = /\p{Mn}/gu;
const LETTER = /^\p{L}/u;

/**
 * One character, already lower-cased (it may be two code points, e.g. "i̇" from "İ"), folded. Latin and Greek
 * letters lose their accents; a letter of another script with marks is kept as written (NFC); a stray combining
 * accent is dropped; compatibility forms decompose ("ﬁ" → "fi", "²" → "2").
 */
export function foldChar(lower: string): string {
  const special = SPECIAL[lower];
  if (special) return special;
  const d = lower.normalize("NFKD");
  if (LETTER.test(d) && !STRIP_ACCENTS_OF.test(d)) return lower.normalize("NFKC");
  return d.replace(NONSPACING_MARK, "");
}

/** The name key: folded letters and digits of every script, single spaces; never "" for a non-blank name. */
export function foldName(text: string | null | undefined): string {
  const raw = (text ?? "").normalize("NFKC");
  if (!raw.trim()) return "";
  let out = "";
  for (const ch of raw) out += foldChar(ch.toLowerCase());
  const folded = out.replace(/[^\p{L}\p{N}\p{M}]+/gu, " ").trim();
  return folded || raw.toLowerCase().replace(/\s+/g, " ").trim();
}
