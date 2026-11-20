/**
 * S-local-93 (owner, 19 Nov 2026): an event detail (website, organiser, venue, call for speakers address or deadline)
 * is kept only when its saved page and words show it. The words themselves are quote-checked against the page with
 * checkQuote before this runs; this rule checks the value against the words and the page address:
 * - organiser / venue: the value is written inside the words (case, accents and spacing ignored);
 * - website: the URL's site is the saved page's own site (www. ignored), and the words are not empty;
 * - cfs_url: the URL is the saved page's address, or it is written in the words;
 * - cfs_deadline, start_date, end_date: the ISO date is written in the words (ranges too: "20 to 22 October 2026") (14 May 2026, 14 mai 2026, 14. Mai 2026, May 14, 2026,
 *   14.05.2026, 14/05/2026, 2026-05-14). A date with no year on the page is never read.
 */
export const DETAIL_FIELDS = ["website", "organiser", "venue", "cfs_url", "cfs_deadline", "start_date", "end_date"] as const;
export type DetailField = (typeof DETAIL_FIELDS)[number];

export type DetailCheck =
  | { ok: true }
  | { ok: false; reason: "not_in_words" | "other_site" | "bad_url" | "bad_date" | "date_not_in_words" };

const fold = (s: string) => s.normalize("NFKD").replace(/\p{M}/gu, "").replace(/[‘’‚‛′]/g, "'").replace(/[“”„‟″«»]/g, '"').replace(/\s+/g, " ").trim().toLowerCase();

/** "www.enforcetac.com" from any address; null when it is not an http(s) URL. */
export function siteOf(url: string): string | null {
  try {
    const u = new URL(url.trim());
    if (u.protocol !== "http:" && u.protocol !== "https:") return null;
    return u.hostname.toLowerCase().replace(/^www\./, "");
  } catch {
    return null;
  }
}

const sameAddress = (a: string, b: string) => {
  const n = (u: string) => u.trim().replace(/^https?:\/\//i, "").replace(/^www\./i, "").replace(/[#?].*$/, "").replace(/\/+$/, "").toLowerCase();
  return n(a) === n(b);
};

/** Month names (folded) → month number, for the languages of the events research. */
const MONTHS: Record<string, number> = {};
const MONTH_NAMES: string[][] = [
  ["january", "jan", "janvier", "janv", "januar", "jänner", "januari", "enero", "gennaio", "janeiro", "stycznia", "styczen", "ledna", "januára", "januar", "tammikuuta", "ianuarie", "siječnja", "sausio", "janvāra", "jaanuar", "ocak"],
  ["february", "feb", "fevrier", "fevr", "februar", "februari", "febrero", "febbraio", "fevereiro", "lutego", "luty", "unora", "februára", "helmikuuta", "februarie", "veljače", "vasario", "februāra", "veebruar", "subat"],
  ["march", "mar", "mars", "marz", "maart", "marzo", "marco", "marca", "marzec", "brezna", "marca", "maaliskuuta", "martie", "ožujka", "kovo", "marta", "marts", "mart"],
  ["april", "apr", "avril", "abril", "aprile", "kwietnia", "kwiecien", "dubna", "apríla", "huhtikuuta", "aprilie", "travnja", "balandžio", "aprīļa", "aprill", "nisan"],
  ["may", "mai", "mei", "mayo", "maggio", "maio", "maja", "maj", "května", "mája", "toukokuuta", "svibnja", "gegužės", "maija", "mayis"],
  ["june", "jun", "juin", "juni", "junio", "giugno", "junho", "czerwca", "czerwiec", "června", "júna", "kesäkuuta", "iunie", "lipnja", "birželio", "jūnija", "juuni", "haziran"],
  ["july", "jul", "juillet", "juli", "julio", "luglio", "julho", "lipca", "lipiec", "července", "júla", "heinäkuuta", "iulie", "srpnja", "liepos", "jūlija", "juuli", "temmuz"],
  ["august", "aug", "aout", "augustus", "agosto", "sierpnia", "sierpien", "srpna", "augusta", "elokuuta", "kolovoza", "rugpjūčio", "augusts", "augustil", "agustos"],
  ["september", "sep", "sept", "septembre", "septiembre", "settembre", "setembro", "wrzesnia", "wrzesien", "září", "septembra", "syyskuuta", "septembrie", "rujna", "rugsėjo", "septembris", "eylul"],
  ["october", "oct", "octobre", "oktober", "octubre", "ottobre", "outubro", "pazdziernika", "pazdziernik", "října", "októbra", "lokakuuta", "octombrie", "spalio", "oktobris", "ekim"],
  ["november", "nov", "novembre", "noviembre", "novembro", "listopada", "listopad", "listopadu", "novembra", "marraskuuta", "noiembrie", "studenog", "lapkričio", "novembris", "kasim"],
  ["december", "dec", "decembre", "dezember", "diciembre", "dicembre", "dezembro", "grudnia", "grudzien", "prosince", "decembra", "joulukuuta", "decembrie", "prosinca", "gruodžio", "decembris", "detsember", "aralik"],
];
/** More month forms seen on saved pages (owner's events research, 19 Nov 2026): Slovenian, Greek, Latvian, Hungarian, Croatian, Estonian. */
const MORE_MONTH_NAMES: string[][] = [["januarja", "ιανουαριου", "ιανουαριος", "janvari", "januar", "január", "januára", "sijecnja", "januara"], ["februarja", "φεβρουαριου", "φεβρουαριος", "februari", "február", "veljace", "februara"], ["marca", "μαρτιου", "μαρτιος", "marta", "március", "ozujka", "marta", "martsil", "marts"], ["aprila", "απριλιου", "απριλιος", "aprili", "április", "travnja", "aprillil"], ["maja", "μαιου", "μαιος", "maija", "május", "svibnja", "maja", "mail"], ["junija", "ιουνιου", "ιουνιος", "junija", "június", "lipnja", "juna", "juunil"], ["julija", "ιουλιου", "ιουλιος", "julija", "július", "srpnja", "jula", "juulil"], ["avgusta", "αυγουστου", "αυγουστος", "augusta", "augusztus", "kolovoza", "avgusta", "augustil"], ["septembra", "σεπτεμβριου", "σεπτεμβριος", "septembri", "szeptember", "rujna", "septembril"], ["oktobra", "οκτωβριου", "οκτωβριος", "oktobri", "október", "oktoobril"], ["novembra", "νοεμβριου", "νοεμβριος", "novembri", "november", "studenoga", "novembril"], ["decembra", "δεκεμβριου", "δεκεμβριος", "decembri", "december", "prosinca", "detsembril"]];
MONTH_NAMES.forEach((names, i) => { for (const n of names) MONTHS[fold(n)] ??= i + 1; });
MORE_MONTH_NAMES.forEach((names, i) => { for (const n of names) MONTHS[fold(n)] ??= i + 1; });

const pad = (n: number) => String(n).padStart(2, "0");
const iso = (y: number, m: number, d: number) => (m >= 1 && m <= 12 && d >= 1 && d <= 31 ? `${y}-${pad(m)}-${pad(d)}` : null);

/** Every full date (with a year) written in the text, as ISO days. */
export function datesIn(text: string): string[] {
  const folded = fold(text);
  // "listopad(a)" is November in Polish and Czech but October in Croatian: both readings count, the researcher
  // gives the one the page means.
  if (/listopad/.test(folded)) {
    return [...new Set([...datesOf(folded), ...datesOf(folded.replace(/listopad[au]?/g, "oktober"))])];
  }
  return datesOf(folded);
}

function datesOf(t: string): string[] {
  const out = new Set<string>();
  const add = (v: string | null) => { if (v) out.add(v); };
  for (const m of t.matchAll(/\b(\d{4})-(\d{1,2})-(\d{1,2})\b/g)) add(iso(Number(m[1]), Number(m[2]), Number(m[3])));
  for (const m of t.matchAll(/\b(\d{1,2})[./](\d{1,2})[./](\d{4})\b/g)) add(iso(Number(m[3]), Number(m[2]), Number(m[1])));
  // US order "11/16/2026": read month first when the day-first reading is impossible.
  for (const m of t.matchAll(/\b(\d{1,2})\/(\d{1,2})\/(\d{4})\b/g)) if (Number(m[2]) > 12) add(iso(Number(m[3]), Number(m[1]), Number(m[2])));
  const word = "(\\p{L}+)\\.?";
  for (const m of t.matchAll(new RegExp(`\\b(\\d{1,2})(?:st|nd|rd|th|er|\\.)?\\s+(?:de\\s+)?${word}\\s+(?:de\\s+)?(\\d{4})\\b`, "gu"))) {
    const mo = MONTHS[m[2] ?? ""];
    if (mo) add(iso(Number(m[3]), mo, Number(m[1])));
  }
  for (const m of t.matchAll(new RegExp(`\\b${word}\\s+(\\d{1,2})(?:st|nd|rd|th)?,?\\s+(\\d{4})\\b`, "gu"))) {
    const mo = MONTHS[m[1] ?? ""];
    if (mo) add(iso(Number(m[3]), mo, Number(m[2])));
  }
  // Ranges: "20 to 22 October 2026", "du 18 au 20 novembre 2025", "1.–3. Juni 2027", "20-22 Oct 2026",
  // "September 1–3, 2026", "30 September – 2 October 2026" (the first day takes the year written at the end).
  const sep = "\\s*(?:-|–|—|&|to|au|bis|al|tot|do|a|til|till|et|and|und|y|e|i|in|og|och|ja|es|si|ir|un)\\s*";
  for (const m of t.matchAll(new RegExp(`\\b(\\d{1,2})(?:st|nd|rd|th|er|\\.)?${sep}(\\d{1,2})(?:st|nd|rd|th|\\.)?\\s+(?:de\\s+)?${word},?\\s+(?:de\\s+)?(\\d{4})\\b`, "gu"))) {
    const mo = MONTHS[m[3] ?? ""];
    if (mo) { add(iso(Number(m[4]), mo, Number(m[1]))); add(iso(Number(m[4]), mo, Number(m[2]))); }
  }
  for (const m of t.matchAll(new RegExp(`\\b${word}\\s+(\\d{1,2})(?:st|nd|rd|th)?${sep}(\\d{1,2})(?:st|nd|rd|th)?,?\\s+(\\d{4})\\b`, "gu"))) {
    const mo = MONTHS[m[1] ?? ""];
    if (mo) { add(iso(Number(m[4]), mo, Number(m[2]))); add(iso(Number(m[4]), mo, Number(m[3]))); }
  }
  for (const m of t.matchAll(new RegExp(`\\b(\\d{1,2})(?:st|nd|rd|th|er|\\.)?\\s+${word}${sep}(\\d{1,2})(?:st|nd|rd|th|\\.)?\\s+${word}\\s+(\\d{4})\\b`, "gu"))) {
    const m1 = MONTHS[m[2] ?? ""], m2 = MONTHS[m[4] ?? ""];
    if (m1 && m2) { add(iso(Number(m[5]), m1, Number(m[1]))); add(iso(Number(m[5]), m2, Number(m[3]))); }
  }
  for (const m of t.matchAll(/\b(\d{1,2})\.?\s*[-–]\s*(\d{1,2})\.(\d{1,2})\.(\d{4})\b/g)) {
    add(iso(Number(m[4]), Number(m[3]), Number(m[1]))); add(iso(Number(m[4]), Number(m[3]), Number(m[2])));
  }
  // "26.–28. 5. 2027" (a day range before a numeric month and year, spaces allowed)
  for (const m of t.matchAll(/\b(\d{1,2})\.?\s*[-–]\s*(\d{1,2})\.\s*(\d{1,2})\.\s*(\d{4})\b/g)) {
    add(iso(Number(m[4]), Number(m[3]), Number(m[1]))); add(iso(Number(m[4]), Number(m[3]), Number(m[2])));
  }
  // "2028: May 9th - 11th" (the year first, then the month and a day or day range)
  for (const m of t.matchAll(new RegExp(`\\b(\\d{4})\\s*[:,]?\\s+${word}\\s+(\\d{1,2})(?:st|nd|rd|th)?(?:\\s*[-–]\\s*(\\d{1,2})(?:st|nd|rd|th)?)?\\b`, "gu"))) {
    const mo = MONTHS[m[2] ?? ""];
    if (mo) { add(iso(Number(m[1]), mo, Number(m[3]))); if (m[4]) add(iso(Number(m[1]), mo, Number(m[4]))); }
  }
  // "21. 5. 2026" (spaces after the dots)
  for (const m of t.matchAll(/\b(\d{1,2})\.\s+(\d{1,2})\.\s+(\d{4})\b/g)) add(iso(Number(m[3]), Number(m[2]), Number(m[1])));
  // Year first: "2026. gada 5. novembri" (Latvian), "2026. majus 5." (Hungarian), "2026. majus 5-6."
  for (const m of t.matchAll(new RegExp(`\\b(\\d{4})\\.\\s*(?:gada\\s+)?(\\d{1,2})\\.\\s*${word}`, "gu"))) {
    const mo = MONTHS[m[3] ?? ""];
    if (mo) add(iso(Number(m[1]), mo, Number(m[2])));
  }
  for (const m of t.matchAll(new RegExp(`\\b(\\d{4})\\.\\s*${word}\\s+(\\d{1,2})\\.?(?:\\s*[-–]\\s*(\\d{1,2})\\.?)?`, "gu"))) {
    const mo = MONTHS[m[2] ?? ""];
    if (mo) { add(iso(Number(m[1]), mo, Number(m[3]))); if (m[4]) add(iso(Number(m[1]), mo, Number(m[4]))); }
  }
  return [...out];
}

export function checkDetail(d: { field: DetailField; value: string; words: string; pageUrl: string }): DetailCheck {
  const value = d.value.trim();
  switch (d.field) {
    case "organiser":
    case "venue":
      return fold(d.words).includes(fold(value)) ? { ok: true } : { ok: false, reason: "not_in_words" };
    case "website": {
      const site = siteOf(value);
      const page = siteOf(d.pageUrl);
      if (!site) return { ok: false, reason: "bad_url" };
      return page && (page === site || page.endsWith(`.${site}`)) ? { ok: true } : { ok: false, reason: "other_site" };
    }
    case "cfs_url": {
      if (!siteOf(value)) return { ok: false, reason: "bad_url" };
      if (sameAddress(value, d.pageUrl)) return { ok: true };
      return fold(d.words).includes(fold(value).replace(/^https?:\/\//, "").replace(/^www\./, "").replace(/\/+$/, "")) ? { ok: true } : { ok: false, reason: "not_in_words" };
    }
    case "cfs_deadline":
    case "start_date":
    case "end_date":
      if (!/^\d{4}-\d{2}-\d{2}$/.test(value)) return { ok: false, reason: "bad_date" };
      return datesIn(d.words).includes(value) ? { ok: true } : { ok: false, reason: "date_not_in_words" };
  }
}
