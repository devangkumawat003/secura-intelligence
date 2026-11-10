/**
 * TS twins of the SQL block keys (owner decision 6, S-local-8). They must give
 * the same answer as `f_block_norm` / `f_block_domain`; a DB parity test
 * (tests/db/p6b-blocking.test.ts) checks a set of samples. Pure, client-safe.
 */

/**
 * Letters that `unaccent` rewrites but Unicode decomposition does not split
 * (stroke letters, ligatures). Lower case only: the input is lower-cased first.
 */
const UNACCENT_EXTRA: Readonly<Record<string, string>> = {
  ß: "ss",
  æ: "ae",
  œ: "oe",
  ø: "o",
  ł: "l",
  đ: "d",
  ð: "d",
  þ: "th",
  ħ: "h",
  ı: "i",
  ŀ: "l",
  ŧ: "t",
};

/** `f_unaccent`: drop accents (decompose, strip combining marks) and spell out a few special letters. */
export function unaccent(text: string): string {
  return text
    .normalize("NFD")
    .replace(/\p{M}+/gu, "")
    .replace(/[ßæœøłđðþħıŀŧ]/g, (ch) => UNACCENT_EXTRA[ch] ?? ch)
    .normalize("NFC");
}

/** Postgres `btrim(text)`: removes spaces only (not tabs or new lines). */
const btrimSpaces = (text: string) => text.replace(/^ +| +$/g, "");

/** Postgres ARE `\s` in the C locale: space, tab, new line, return, form feed, vertical tab. */
const PG_SPACE_RUN = /[ \t\n\r\f\v]+/g;

/**
 * `f_block_norm`: lower case, trim spaces, drop accents, collapse whitespace
 * runs to one space. Null when nothing is left (the DB refuses an empty key).
 */
export function blockNorm(text: string | null | undefined): string | null {
  const out = unaccent(btrimSpaces((text ?? "").toLowerCase())).replace(PG_SPACE_RUN, " ");
  return out === "" ? null : out;
}

const SCHEME_HOST = /^[a-z][a-z0-9+.-]*:\/\/([^/:?#@]+)/;
const BARE_HOST = /^([^/:?#@ \t\n\r\f\v]+)/;

/**
 * `f_block_domain`: the host of a web address (or a bare domain), lower case,
 * without a leading "www.". Null when there is none.
 */
export function blockDomain(text: string | null | undefined): string | null {
  if (text === null || text === undefined) return null;
  const s = btrimSpaces(text.toLowerCase());
  const host = SCHEME_HOST.exec(s)?.[1] ?? BARE_HOST.exec(s)?.[1] ?? null;
  if (host === null) return null;
  const out = host.replace(/^www\./, "");
  return out === "" ? null : out;
}

/** `find_website_block`'s match: the same site, or one of its subdomains. */
export function websiteMatches(blockedDomain: string, url: string): boolean {
  const host = blockDomain(url);
  return host !== null && (host === blockedDomain || host.endsWith(`.${blockedDomain}`));
}
