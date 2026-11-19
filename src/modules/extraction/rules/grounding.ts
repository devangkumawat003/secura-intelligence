/**
 * Grounding (owner decision 10, 30 Oct 2026; S-local-12): every value needs
 * words on a saved page, and the value must be inside those words. Pure, no
 * I/O. Used by the fact form (a person's date words), the agency review
 * screen and the AI page reader (P10a) before anything becomes a proposal.
 *
 * - `parseStatedDate(words)` reads a date ONLY from the given words. No year,
 *   relative words ("now", "nå", "derzeit", "on Thursday") or an ambiguous
 *   day/month order → no date.
 * - `valueInWords(kind, value, words)` checks a number, a vendor/model text or
 *   a person's name is in the words.
 * - `isRelativeDateWords(words)` says whether the words use relative time.
 */

import { foldChar } from "@/shared/name-fold";

export type StatedDatePrecision = "day" | "month" | "year";

export type NoStatedDateReason =
  /** Nothing to read. */
  | "empty"
  /** No date at all in the words. */
  | "no_date"
  /** A month or day, but no year ("18 June"). */
  | "no_year"
  /** Only relative time words ("now", "nå", "last week", "on Thursday"). */
  | "relative"
  /** A numeric date that reads both ways round (03/04/2026). */
  | "ambiguous"
  /** Looks like a date but does not exist (31 June 2026). */
  | "not_a_real_date";

export type StatedDate = {
  /** YYYY-MM-DD; month precision → the 1st, year precision → 1 January. */
  eventDate: string;
  precision: StatedDatePrecision;
  /** The exact part of the words the date was read from. */
  matched: string;
};

export type StatedDateResult = StatedDate | { none: NoStatedDateReason };

// ---------------------------------------------------------------------------
// Folding with an index map back to the original words
// ---------------------------------------------------------------------------

/** One folded char per output position, with the original span it came from. */
type Folded = { s: string; starts: number[]; ends: number[] };

/**
 * Lower case, accents folded, every whitespace run → one space. Keeps punctuation. Accents are dropped from Latin
 * and Greek letters only; Cyrillic and other scripts keep their letters (`foldChar`, shared with `foldName`).
 */
function fold(text: string): Folded {
  let s = "";
  const starts: number[] = [];
  const ends: number[] = [];
  let i = 0;
  for (const ch of text) {
    const start = i;
    i += ch.length;
    let f: string;
    if (/\s/u.test(ch)) f = " ";
    else {
      f = foldChar(ch.toLowerCase());
    }
    for (const c of f) {
      if (c === " " && s.endsWith(" ")) continue;
      s += c;
      starts.push(start);
      ends.push(i);
    }
  }
  return { s, starts, ends };
}

/**
 * Plain folded text: lower case, accents folded, punctuation dropped, single spaces. Letters and digits of every
 * script are kept (18 Nov 2026: it kept only a–z and 0–9, so a Greek or Cyrillic name folded to "" and any two
 * such names compared equal). A non-blank text never folds to "".
 */
export function foldForMatch(text: string): string {
  const raw = text.normalize("NFKC");
  const folded = fold(raw)
    .s.replace(/[^\p{L}\p{N}\p{M}]+/gu, " ")
    .trim();
  return folded || (raw.trim() ? raw.toLowerCase().replace(/\s+/g, " ").trim() : "");
}

const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

// ---------------------------------------------------------------------------
// Month names, folded with the same fold as the words (case, Latin and Greek accents)
// ---------------------------------------------------------------------------

/**
 * Month names per month, in every language we read (19 Nov 2026, remediation plan Phase 7: "14 Nisan 2026" was read
 * only as 2026). Nominative plus the forms dates use: genitive ("14 kwietnia 2026", "14. travnja 2026", "14
 * Απριλίου 2026"), locative / inessive ("w kwietniu 2026", "huhtikuussa 2026", "2026 áprilisában"). Written as on the
 * page; folded when the table is built. Short abbreviations only where they are not everyday words.
 */
const MONTH_WORDS: Record<number, readonly string[]> = {
  1: [
    "january", "jan", "janeiro", "enero", "ene", "janvier", "janv", "januar", "jänner", "januari", "gennaio", "gen",
    "ocak", "styczeń", "stycznia", "styczniu", "leden", "ledna", "lednu", "január", "januára", "januári", "januárban",
    "ianuarie", "siječanj", "siječnja", "siječnju", "januarja", "januara", "януари", "јануар", "јануара", "січень", "січня",
    "ιανουάριος", "ιανουαρίου", "tammikuu", "tammikuuta", "tammikuussa", "jaanuar", "jaanuaril", "jaanuaris", "janvāris",
    "janvārī", "janvāra", "sausis", "sausio", "sausį",
  ],
  2: [
    "february", "feb", "fevereiro", "fev", "febrero", "février", "févr", "februar", "februari", "febbraio",
    "şubat", "luty", "lutego", "lutym", "únor", "února", "únoru", "február", "februára", "februári", "febr", "februárban",
    "februarie", "veljača", "veljače", "veljači", "februarja", "februara", "фебруари", "февруари", "фебруар", "фебруара",
    "лютий", "лютого", "φεβρουάριος", "φεβρουαρίου", "helmikuu", "helmikuuta", "helmikuussa", "veebruar", "veebruaril",
    "veebruaris", "februāris", "februārī", "februāra", "vasaris", "vasario", "vasarį",
  ],
  3: [
    "march", "mar", "março", "marzo", "mars", "märz", "maerz", "maart", "mrt", "marts",
    "mart", "marzec", "marca", "marcu", "březen", "března", "březnu", "marec", "marci", "március", "márciusban",
    "martie", "ožujak", "ožujka", "ožujku", "marta", "март", "марта", "березень", "березня", "μάρτιος", "μαρτίου",
    "maaliskuu", "maaliskuuta", "maaliskuussa", "märts", "märtsil", "märtsis", "martā", "kovas", "kovo", "kovą",
  ],
  4: [
    "april", "apr", "abril", "abr", "avril", "avr", "aprile",
    "nisan", "kwiecień", "kwietnia", "kwietniu", "duben", "dubna", "dubnu", "apríl", "apríla", "apríli", "április",
    "ápr", "áprilisban", "áprilisában", "aprilie", "travanj", "travnja", "travnju", "aprila", "април", "априла", "квітень",
    "квітня", "απρίλιος", "απριλίου", "huhtikuu", "huhtikuuta", "huhtikuussa", "aprill", "aprillil", "aprillis",
    "aprīlis", "aprīlī", "aprīļa", "balandis", "balandžio", "balandį",
  ],
  5: [
    "may", "maio", "mai", "mayo", "mei", "maj", "maggio", "mag",
    "mayıs", "maja", "maju", "květen", "května", "květnu", "máj", "mája", "máji", "május", "májusban",
    "svibanj", "svibnja", "svibnju", "май", "мај", "маја", "травень", "травня", "μάιος", "μαΐου", "toukokuu",
    "toukokuuta", "toukokuussa", "maijs", "maijā", "maija", "gegužė", "gegužės", "gegužę",
  ],
  6: [
    "june", "jun", "junho", "junio", "juin", "juni", "giugno", "giu",
    "haziran", "czerwiec", "czerwca", "czerwcu", "červen", "června", "červnu", "jún", "júna", "júni", "június",
    "júniusban", "iunie", "lipanj", "lipnja", "lipnju", "junij", "junija", "juna", "юни", "јун", "јуна",
    "червень", "червня", "ιούνιος", "ιουνίου", "kesäkuu", "kesäkuuta", "kesäkuussa", "juuni", "juunil", "juunis",
    "jūnijs", "jūnijā", "jūnija", "birželis", "birželio", "birželį",
  ],
  7: [
    "july", "jul", "julho", "julio", "juillet", "juil", "juli", "luglio", "lug",
    "temmuz", "lipiec", "lipca", "lipcu", "červenec", "července", "červenci", "júl", "júla", "júli", "július",
    "júliusban", "iulie", "srpanj", "srpnja", "srpnju", "julij", "julija", "jula", "юли", "јул", "јула",
    "липень", "липня", "ιούλιος", "ιουλίου", "heinäkuu", "heinäkuuta", "heinäkuussa", "juuli", "juulil", "juulis",
    "jūlijs", "jūlijā", "jūlija", "liepa", "liepos", "liepą",
  ],
  8: [
    "august", "aug", "agosto", "ago", "août", "augustus", "augusti",
    "ağustos", "sierpień", "sierpnia", "sierpniu", "srpen", "srpna", "srpnu", "augusta", "auguste", "augusztus",
    "augusztusban", "kolovoz", "kolovoza", "kolovozu", "avgust", "avgusta", "август", "августа", "серпень", "серпня",
    "αύγουστος", "αυγούστου", "elokuu", "elokuuta", "elokuussa", "augustil", "augustis", "augusts", "augustā",
    "rugpjūtis", "rugpjūčio", "rugpjūtį",
  ],
  9: [
    "september", "sep", "sept", "setembro", "set.", "septiembre", "setiembre", "septembre", "settembre",
    "eylül", "wrzesień", "września", "wrześniu", "září", "septembra", "septembri", "szeptember", "szept",
    "szeptemberben", "septembrie", "rujan", "rujna", "rujnu", "septembar", "септември", "септембар", "септембра",
    "вересень", "вересня", "σεπτέμβριος", "σεπτεμβρίου", "syyskuu", "syyskuuta", "syyskuussa", "septembril",
    "septembris", "septembrī", "rugsėjis", "rugsėjo", "rugsėjį",
  ],
  10: [
    "october", "oct", "outubro", "out.", "octubre", "octobre", "oktober", "okt", "ottobre", "ott",
    "ekim", "październik", "października", "październiku", "říjen", "října", "říjnu", "október", "októbra", "októbri",
    "októberben", "octombrie", "oktobra", "oktobar", "октомври", "октобар", "октобра", "жовтень", "жовтня",
    "οκτώβριος", "οκτωβρίου", "lokakuu", "lokakuuta", "lokakuussa", "oktoober", "oktoobril", "oktoobris", "oktobris",
    "oktobrī", "spalis", "spalio", "spalį",
  ],
  11: [
    "november", "nov", "novembro", "noviembre", "novembre",
    "kasım", "listopadzie", "novembra", "novembri", "novemberben", "noiembrie", "studeni", "studenoga", "studenog",
    "studenom", "novembar", "ноември", "новембар", "новембра", "листопад", "листопада", "νοέμβριος", "νοεμβρίου",
    "marraskuu", "marraskuuta", "marraskuussa", "novembril", "novembris", "novembrī", "lapkritis", "lapkričio", "lapkritį",
  ],
  12: [
    "december", "dec", "dezembro", "dez", "diciembre", "dic", "décembre", "dezember", "desember", "des", "dicembre",
    "aralık", "grudzień", "grudnia", "grudniu", "prosinec", "prosince", "prosinci", "decembra", "decembri",
    "decemberben", "decembrie", "prosinac", "prosinca", "prosincu", "decembar", "декември", "децембар", "децембра",
    "грудень", "грудня", "δεκέμβριος", "δεκεμβρίου", "joulukuu", "joulukuuta", "joulukuussa", "detsember", "detsembril",
    "detsembris", "decembris", "decembrī", "gruodis", "gruodžio", "gruodį",
  ],
};

/**
 * Month words that name different months in different languages: "listopad" is November in Polish and Czech and
 * October in Croatian (and "listopada" / "listopadu" follow both). Their dates are read with their year only.
 */
const AMBIGUOUS_MONTH_WORDS = ["listopad", "listopada", "listopadu"];

/** Folds a table word exactly as `fold` folds the words. */
const foldWord = (w: string) => fold(w.normalize("NFKC")).s;

const MONTH_OF = new Map<string, number>();
for (const [m, words] of Object.entries(MONTH_WORDS)) for (const w of words) MONTH_OF.set(foldWord(w), Number(m));
for (const w of AMBIGUOUS_MONTH_WORDS) MONTH_OF.set(foldWord(w), -1);

/** Longest first so "september" wins over "sep". "set." / "out." need their dot (English words). */
const MONTH_ALT = [...MONTH_OF.keys()]
  .sort((a, b) => b.length - a.length)
  .map(escapeRe)
  .join("|");
const MONTH = `(?<!\\p{L})(${MONTH_ALT})(?!\\p{L})\\.?`;
/** The month number of a folded month word; -1 for a word that names different months (`AMBIGUOUS_MONTH_WORDS`). */
const monthOf = (word: string) => MONTH_OF.get(word) ?? MONTH_OF.get(`${word}.`) ?? 0;

const ORDINAL = "(?:st|nd|rd|th|er|e|o)?\\.?";
const OF = "(?:(?:of|de|del|di|du|the)\\s+)?";

type Read = { y: number; mo: number; d: number | null };
type Pattern = {
  re: RegExp;
  read: (m: RegExpExecArray) => Read | "ambiguous" | null;
  precision: StatedDatePrecision | null;
  /** The capture group of a month name that must be written in lower case on the page (Hungarian, Latvian, Lithuanian). */
  lowerMonthGroup?: number;
};

const num = (s: string | undefined) => Number(s ?? "NaN");

/** Year-first dates mark the year: "2026." (hu, lv, hr), "2026 m." (lt), "2026. gada" (lv). */
const YEAR_MARK = "(?:\\.\\s*gada|\\s+gada|\\s*m\\.|\\.)";

/** Most specific first: a span taken by an earlier pattern is not read again. */
const PATTERNS: Pattern[] = [
  // 18 June 2026 · 18. Juni 2026 · 18 de junho de 2026 · 1er mai 2026 · 14 Nisan 2026 · 14 kwietnia 2026 · 14 Απριλίου 2026
  {
    re: new RegExp(`(?<!\\d)(\\d{1,2})${ORDINAL}\\s*${OF}${MONTH}(?:\\s*,\\s*|\\s+)${OF}(\\d{4})(?!\\d)`, "gu"),
    read: (m) => ({ d: num(m[1]), mo: monthOf(m[2] ?? ""), y: num(m[3]) }),
    precision: "day",
  },
  // June 18, 2026 · August 14th 2026
  {
    re: new RegExp(`${MONTH}\\s+(\\d{1,2})${ORDINAL},?\\s+(\\d{4})(?!\\d)`, "gu"),
    read: (m) => ({ mo: monthOf(m[1] ?? ""), d: num(m[2]), y: num(m[3]) }),
    precision: "day",
  },
  // 2026. április 14. (hu) · 2026 m. balandžio 14 d. (lt)
  {
    re: new RegExp(`(?<!\\d)(\\d{4})${YEAR_MARK}\\s*${MONTH}\\s+(\\d{1,2})(?:\\.|-?\\p{L}{1,3}\\.?)?(?!\\d)`, "gud"),
    read: (m) => ({ y: num(m[1]), mo: monthOf(m[2] ?? ""), d: num(m[3]) }),
    precision: "day",
    lowerMonthGroup: 2,
  },
  // 2026. gada 14. aprīlī (lv)
  {
    re: new RegExp(`(?<!\\d)(\\d{4})\\.?\\s*gada\\s+(\\d{1,2})\\.\\s*${MONTH}`, "gud"),
    read: (m) => ({ y: num(m[1]), d: num(m[2]), mo: monthOf(m[3] ?? "") }),
    precision: "day",
    lowerMonthGroup: 3,
  },
  // 2026-06-18
  {
    re: /(?<![\d.\/-])(\d{4})-(\d{1,2})-(\d{1,2})(?![\d.\/-]?\d)/g,
    read: (m) => ({ y: num(m[1]), mo: num(m[2]), d: num(m[3]) }),
    precision: "day",
  },
  // 18.06.2026 (always day first) · 18/06/2026 · 06/18/2026 (US only when unambiguous)
  {
    re: /(?<![\d.\/-])(\d{1,2})([./-])(\d{1,2})\2(\d{4})(?!\d)/g,
    read: (m) => {
      const a = num(m[1]);
      const b = num(m[3]);
      const y = num(m[4]);
      if (m[2] === "." || a === b) return { d: a, mo: b, y };
      if (a > 12 && b <= 12) return { d: a, mo: b, y };
      if (b > 12 && a <= 12) return { d: b, mo: a, y };
      if (a <= 12 && b <= 12) return "ambiguous";
      return null;
    },
    precision: "day",
  },
  // 2026-06
  {
    re: /(?<![\d.\/-])(\d{4})-(\d{2})(?![\d.\/-]?\d)/g,
    read: (m) => {
      const mo = num(m[2]);
      return mo >= 1 && mo <= 12 ? { y: num(m[1]), mo, d: null } : null;
    },
    precision: "month",
  },
  // May 2026 · May of 2024 · beginning in May 2026 · im Juni 2024 · i mars 2025 · maio de 2024 · w kwietniu 2026
  {
    re: new RegExp(`${MONTH}(?:\\s*,\\s*|\\s+)${OF}(\\d{4})(?!\\d)`, "gu"),
    read: (m) => ({ mo: monthOf(m[1] ?? ""), y: num(m[2]), d: null }),
    precision: "month",
  },
  // 2026. áprilisában (hu) · 2026 m. balandį (lt) · 2026. gada aprīlī (lv); a year with no mark ("2026 may") is not read
  {
    re: new RegExp(`(?<!\\d)(\\d{4})${YEAR_MARK}\\s*${MONTH}`, "gud"),
    read: (m) => ({ y: num(m[1]), mo: monthOf(m[2] ?? ""), d: null }),
    precision: "month",
    lowerMonthGroup: 2,
  },
  // 2026 · sommeren 2020 · summer 2024 · Q3 2025 · early 2025
  {
    re: /(?<![\d.,\/-])(19[89]\d|20\d\d)(?![\d]|[.,]\d)/g,
    read: (m) => ({ y: num(m[1]), mo: 1, d: null }),
    precision: "year",
  },
];

const pad = (n: number) => String(n).padStart(2, "0");

function realDate(y: number, mo: number, d: number): boolean {
  if (!Number.isInteger(y) || !Number.isInteger(mo) || !Number.isInteger(d)) return false;
  if (y < 1900 || y > 2100 || mo < 1 || mo > 12 || d < 1 || d > 31) return false;
  const date = new Date(Date.UTC(y, mo - 1, d));
  return date.getUTCFullYear() === y && date.getUTCMonth() === mo - 1 && date.getUTCDate() === d;
}

type Candidate = { start: number; end: number; result: StatedDate | "ambiguous" | "invalid" };

const MONTH_ONLY = new RegExp(MONTH, "u");
const DAY_ONLY = /(?<![\d])\d{1,2}(?:st|nd|rd|th|\.)(?!\d)/;

/**
 * The date the words state, read ONLY from those words. Month names in EN,
 * PT, ES, FR, DE, NL, NO/DA, SV, IT, TR, PL, CS, SK, HU, RO, HR, SL, SR, BG,
 * UK, EL, FI, ET, LV and LT (`MONTH_WORDS`; "listopad" reads as its year
 * only); year-first dates with a year mark ("2026. április 14.", "2026 m.
 * balandžio 14 d."); dd.mm.yyyy, dd/mm/yyyy, ISO; US
 * mm/dd only when the day is over 12. No year, relative words or a day/month
 * order that reads both ways → `{ none: reason }`. When the words hold
 * several dates, the first one wins.
 */
export function parseStatedDate(words: string): StatedDateResult {
  const original = words.normalize("NFKC");
  if (original.trim() === "") return { none: "empty" };
  const f = fold(original);
  const taken: Candidate[] = [];

  for (const p of PATTERNS) {
    for (const m of f.s.matchAll(p.re)) {
      const start = m.index;
      const end = start + m[0].length;
      if (taken.some((c) => start < c.end && end > c.start)) continue;
      // A year-first month name must be lower case on the page: "2026. április 14." is a date, "by 2026. April saw…"
      // (a sentence ending in a year) is not.
      if (p.lowerMonthGroup !== undefined) {
        const at = m.indices?.[p.lowerMonthGroup]?.[0];
        const first = at === undefined ? undefined : original.slice(f.starts[at] ?? 0, f.ends[at] ?? 0);
        if (!first || first !== first.toLowerCase()) continue;
      }
      const read = p.read(m as RegExpExecArray);
      if (read === null) continue;
      if (read === "ambiguous") {
        taken.push({ start, end, result: "ambiguous" });
        continue;
      }
      // A month word that names different months in different languages ("listopad"): only its year is stated.
      const precision: StatedDatePrecision | null = read.mo === -1 ? "year" : p.precision;
      const mo = read.mo === -1 ? 1 : read.mo;
      const d = read.d ?? 1;
      if (!realDate(read.y, mo, precision === "year" ? 1 : d) || !precision) {
        taken.push({ start, end, result: "invalid" });
        continue;
      }
      const s = f.starts[start] ?? 0;
      const e = f.ends[end - 1] ?? original.length;
      taken.push({
        start,
        end,
        result: {
          eventDate: `${read.y}-${pad(precision === "year" ? 1 : mo)}-${pad(precision === "day" ? d : 1)}`,
          precision,
          matched: original.slice(s, e).trim(),
        },
      });
    }
  }

  const found = taken
    .filter((c): c is Candidate & { result: StatedDate } => typeof c.result === "object")
    .sort((a, b) => a.start - b.start)[0];
  if (found) return found.result;
  if (taken.some((c) => c.result === "ambiguous")) return { none: "ambiguous" };
  if (taken.some((c) => c.result === "invalid")) return { none: "not_a_real_date" };
  if (isRelativeDateWords(original)) return { none: "relative" };
  if (MONTH_ONLY.test(f.s) || DAY_ONLY.test(f.s)) return { none: "no_year" };
  return { none: "no_date" };
}

/** Why the words give no date, in plain words for the screen. */
export const NO_DATE_WORDS: Record<NoStatedDateReason, string> = {
  empty: "Copy the words from the page that say when.",
  no_date: "These words don't give a date.",
  no_year: "These words have no year, so they don't give a date.",
  relative: "Words like “now” or “last week” are not a date. Choose “The page doesn't say”.",
  ambiguous: "Day and month could be either way round. Copy words that name the month.",
  not_a_real_date: "That date does not exist. Check the words.",
};

const PRECISION_RANK: Record<StatedDatePrecision, number> = { year: 1, month: 2, day: 3 };

/** A date cut to a coarser precision: month → the 1st, year → 1 January. */
export function dateAtPrecision(eventDate: string, precision: StatedDatePrecision): string {
  const [y = "", m = "01", d = "01"] = eventDate.slice(0, 10).split("-");
  if (precision === "year") return `${y}-01-01`;
  if (precision === "month") return `${y}-${m}-01`;
  return `${y}-${m}-${d}`;
}

/** Precisions a person may pick for words read at `precision` (same or coarser, never finer). */
export function allowedPrecisions(precision: StatedDatePrecision): StatedDatePrecision[] {
  return (["day", "month", "year"] as const).filter((p) => PRECISION_RANK[p] <= PRECISION_RANK[precision]);
}

/**
 * True when the words yield this date at this precision. A person may make a
 * date coarser than the words ("18 June 2026" kept as June 2026), never finer
 * and never different.
 */
export function statedDateMatches(words: string, eventDate: string, precision: StatedDatePrecision): boolean {
  const parsed = parseStatedDate(words);
  if ("none" in parsed) return false;
  if (PRECISION_RANK[precision] > PRECISION_RANK[parsed.precision]) return false;
  return dateAtPrecision(parsed.eventDate, precision) === eventDate.slice(0, 10);
}

/**
 * Words that may stand next to a date in a dateline or a heading without saying what happened ("Published 3 May
 * 2026", "Updated: 14.04.2026", "Monday, October 19, 2026"): publish / update words, weekdays, small linking words.
 */
const DATELINE_WORDS = new Set(
  [
    "published", "updated", "posted", "date", "dated", "last", "modified", "created", "the", "of", "on", "at", "and",
    "am", "pm", "um", "uhr", "kl", "klokken", "kello", "saat", "godz",
    "monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday", "mon", "tue", "wed", "thu", "fri", "sat", "sun",
    "veröffentlicht", "aktualisiert", "stand", "datum", "vom", "den", "der", "montag", "dienstag", "mittwoch", "donnerstag",
    "freitag", "samstag", "sonntag", "publié", "publie", "mis", "jour", "le", "du", "publicado", "actualizado", "el", "del",
    "pubblicato", "aggiornato", "il", "gepubliceerd", "bijgewerkt", "op", "publisert", "oppdatert", "publiceret",
    "opdateret", "publicerad", "uppdaterad", "yayınlanma", "tarihi", "güncelleme", "opublikowano", "aktualizacja",
    "zveřejněno", "aktualizováno", "publikované", "közzétéve", "frissítve", "publicat", "objavljeno", "ažurirano",
    "публикувано", "опубліковано", "δημοσιεύτηκε", "julkaistu", "päivitetty", "avaldatud", "publicēts",
    "paskelbta",
  ].map((w) => foldForMatch(w)),
);

/**
 * True when the words are only a date (a dateline, a heading or the page's date: "October 19, 2026", "Published 3 May
 * 2026"): they state no event, so they never date a fact (remediation plan Phase 7: no date from the page's date).
 */
export function isBareDate(words: string): boolean {
  const parsed = parseStatedDate(words);
  if ("none" in parsed) return false;
  // A press-release dateline: the date and a place, joined by a dash ("May 8, 2026 - Red Deer, Alberta").
  const marked = words.normalize("NFKC").replace(parsed.matched, "\u0000").trim();
  const PLACE = "(?:\\p{Lu}[\\p{L}'’.-]*[\\s,]*)+";
  if (new RegExp(`^\\u0000\\s*[–—-]\\s*${PLACE}$`, "u").test(marked) || new RegExp(`^${PLACE}[–—-]\\s*\\u0000[\\s.]*$`, "u").test(marked)) return true;
  const rest = foldForMatch(words.normalize("NFKC").replace(parsed.matched, " "));
  return rest
    .split(" ")
    .filter((t) => t && !/^\d+$/.test(t) && !/^\d{1,2}(?:st|nd|rd|th|er|e|o)$/.test(t))
    .every((t) => DATELINE_WORDS.has(t) || t.length < 2);
}

// ---------------------------------------------------------------------------
// Relative time words
// ---------------------------------------------------------------------------

const RELATIVE_TERMS = [
  // English
  "now", "right now", "currently", "current", "recently", "lately", "today", "tonight", "yesterday", "tomorrow", "soon",
  "nowadays", "these days", "at present", "presently", "at the moment", "from now on", "ago", "earlier this", "later this",
  "this week", "this month", "this year", "this summer", "this spring", "this autumn", "this fall", "this winter",
  "last week", "last month", "last year", "last summer", "last spring", "last autumn", "last fall", "last winter",
  "next week", "next month", "next year",
  "monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday",
  // Norwegian / Danish / Swedish
  "nå", "nu", "just nu", "nylig", "nyligen", "nyss", "for tiden", "for tida", "i dag", "idag", "i går", "igår", "i morgen", "imorgen",
  "i år", "i fjor", "i fjol", "i sommer", "i somras", "i høst", "i vinter", "i vår", "denne uken", "denne uka", "forrige uke", "neste uke",
  "denne uge", "sidste uge", "denna vecka", "förra veckan", "snart", "fremover", "framöver", "numera", "nuomstunder", "for nylig",
  "mandag", "tirsdag", "onsdag", "torsdag", "fredag", "lørdag", "søndag", "måndag", "tisdag", "lördag", "söndag",
  // German
  "jetzt", "derzeit", "aktuell", "momentan", "zurzeit", "zur zeit", "heute", "gestern", "morgen", "kürzlich", "kurzlich", "neulich",
  "seit kurzem", "inzwischen", "mittlerweile", "ab sofort", "demnächst", "bald", "diese woche", "letzte woche", "nächste woche",
  "dieses jahr", "letztes jahr", "nächstes jahr", "diesen sommer", "letzten sommer",
  "montag", "dienstag", "mittwoch", "donnerstag", "freitag", "samstag", "sonnabend", "sonntag",
  // Dutch
  "momenteel", "tegenwoordig", "voortaan", "onlangs", "recent", "sinds kort", "vandaag", "gisteren", "binnenkort",
  "deze week", "vorige week", "volgende week", "dit jaar", "vorig jaar", "volgend jaar", "deze zomer", "afgelopen zomer",
  "maandag", "dinsdag", "woensdag", "donderdag", "vrijdag", "zaterdag", "zondag",
  // French
  "maintenant", "actuellement", "aujourd'hui", "demain", "récemment", "désormais", "bientôt", "en ce moment",
  "cette semaine", "la semaine dernière", "la semaine prochaine", "cette année", "l'an dernier", "l'année dernière", "l'an passé",
  "cet été", "lundi", "mardi", "mercredi", "jeudi", "vendredi", "samedi", "dimanche",
  // Spanish
  "ahora", "actualmente", "hoy", "ayer", "mañana", "recientemente", "pronto", "en la actualidad", "esta semana", "la semana pasada",
  "este año", "el año pasado", "este verano", "lunes", "martes", "miércoles", "jueves", "viernes", "sábado", "domingo",
  // Portuguese
  "agora", "atualmente", "hoje", "ontem", "amanhã", "em breve", "nesta semana", "semana passada", "este ano", "ano passado",
  "neste verão", "segunda-feira", "terça-feira", "quarta-feira", "quinta-feira", "sexta-feira",
  // Italian
  "ora", "adesso", "attualmente", "oggi", "ieri", "domani", "recentemente", "presto", "questa settimana", "la settimana scorsa",
  "quest'anno", "l'anno scorso", "quest'estate", "lunedì", "martedì", "mercoledì", "giovedì", "venerdì", "sabato", "domenica",
] as const;

const RELATIVE_RE = new RegExp(
  `(?<![\\p{L}\\p{N}])(?:${[...new Set(RELATIVE_TERMS)]
    .sort((a, b) => b.length - a.length)
    .map((t) => escapeRe(t).replace(/ /g, "\\s+").replace(/'/g, "['’]"))
    .join("|")})(?![\\p{L}\\p{N}])`,
  "iu",
);

/** True when the words use relative time ("now", "nå", "derzeit", "last week", "on Thursday"). */
export function isRelativeDateWords(words: string): boolean {
  return RELATIVE_RE.test(words.normalize("NFKC").toLowerCase());
}

// ---------------------------------------------------------------------------
// Values inside their words
// ---------------------------------------------------------------------------

/** Number words 1–20 (EN, NO/DA, DE, NL, ES, PT, FR), folded. "en"/"ei"/"et" are left out: they are everyday words elsewhere. */
const NUMBER_WORDS: Record<number, readonly string[]> = {
  1: ["one", "ett", "ein", "eine", "eins", "een", "uno", "una", "un", "um", "uma", "une"],
  2: ["two", "to", "zwei", "twee", "dos", "dois", "duas", "deux"],
  3: ["three", "tre", "drei", "drie", "tres", "trois"],
  4: ["four", "fire", "vier", "cuatro", "quatro", "quatre"],
  5: ["five", "fem", "funf", "vijf", "cinco", "cinq"],
  6: ["six", "seks", "sechs", "zes", "seis"],
  7: ["seven", "sju", "syv", "sieben", "zeven", "siete", "sete", "sept"],
  8: ["eight", "atte", "otte", "acht", "ocho", "oito", "huit"],
  9: ["nine", "ni", "neun", "negen", "nueve", "nove", "neuf"],
  10: ["ten", "ti", "zehn", "tien", "diez", "dez", "dix"],
  11: ["eleven", "elleve", "elf", "once", "onze"],
  12: ["twelve", "tolv", "zwolf", "twaalf", "doce", "doze", "douze"],
  13: ["thirteen", "tretten", "dreizehn", "dertien", "trece", "treze", "treize"],
  14: ["fourteen", "fjorten", "vierzehn", "veertien", "catorce", "catorze", "quatorze"],
  15: ["fifteen", "femten", "funfzehn", "vijftien", "quince", "quinze"],
  16: ["sixteen", "seksten", "sechzehn", "zestien", "dieciseis", "dezesseis", "dezasseis", "seize"],
  17: ["seventeen", "sytten", "siebzehn", "zeventien", "diecisiete", "dezessete", "dezassete", "dix sept"],
  18: ["eighteen", "atten", "achtzehn", "achttien", "dieciocho", "dezoito", "dix huit"],
  19: ["nineteen", "nitten", "neunzehn", "negentien", "diecinueve", "dezenove", "dezanove", "dix neuf"],
  20: ["twenty", "tjue", "tyve", "zwanzig", "twintig", "veinte", "vinte", "vingt"],
};

/** Number words that are also common English words: they count only in words that do not read as English. */
const ENGLISH_CLASH = new Set(["to", "fire", "ni", "ti", "once", "elf"]);
const ENGLISH_HINTS = new Set(["the", "and", "with", "has", "have", "are", "is", "was", "were", "their", "our", "its", "this", "that", "for"]);

export type GroundedKind = "number" | "text" | "name";

const NUMBER_OF_WORD = new Map<string, number>(Object.entries(NUMBER_WORDS).flatMap(([n, ws]) => ws.map((w) => [w, Number(n)] as const)));

/** Every number word 1–20 we read (EN, NO/DA, DE, NL, ES, PT, FR), folded, longest first (for building patterns). */
export const NUMBER_WORD_FORMS: readonly string[] = [...NUMBER_OF_WORD.keys()].sort((a, b) => b.length - a.length);

/**
 * A folded number word → its value (1–20), else null. Words that are also common English words ("to", "fire",
 * "ni", "ti", "once", "elf") count only when `english` is false, as in `valueInWords`.
 */
export function numberWordValue(word: string, english: boolean): number | null {
  const w = foldForMatch(word);
  if (english && ENGLISH_CLASH.has(w)) return null;
  return NUMBER_OF_WORD.get(w) ?? null;
}

/** Do these words read as English (one of a few common English words)? */
export const readsAsEnglish = (words: string): boolean => foldForMatch(words).split(" ").some((t) => ENGLISH_HINTS.has(t));

function numberInWords(value: number, words: string): boolean {
  if (!Number.isFinite(value)) return false;
  for (const m of words.normalize("NFKC").matchAll(/\d{1,3}(?:[ ,.\u202f\u00a0']\d{3})+(?!\d)|\d+(?:[.,]\d+)?/g)) {
    const raw = m[0];
    const grouped = /^\d{1,3}(?:[ ,.\u202f\u00a0']\d{3})+$/.test(raw);
    const n = grouped ? Number(raw.replace(/[^\d]/g, "")) : Number(raw.replace(",", "."));
    if (n === value) return true;
  }
  const names = Number.isInteger(value) ? NUMBER_WORDS[value] : undefined;
  if (!names) return false;
  const folded = foldForMatch(words);
  const tokens = folded.split(" ");
  const english = tokens.some((t) => ENGLISH_HINTS.has(t));
  return names.some((w) => {
    if (english && ENGLISH_CLASH.has(w)) return false;
    return new RegExp(`(?:^| )${escapeRe(w)}(?= |$)`).test(folded);
  });
}

/** `v` (folded) as whole words in `w` (folded); a trailing genitive "s" is allowed ("DJIs"). */
const hasPhrase = (w: string, v: string) => v !== "" && new RegExp(`(?:^| )${escapeRe(v)}s?(?= |$)`).test(w);

/**
 * True when the value is inside its words.
 * - `number`: the digits ("3", "1,200") or a number word 1–20 ("three", "tre", "drei").
 * - `text` (vendor, model, site): present after folding (case, accents and
 *   punctuation ignored; "DJIs Dock 3" contains "DJI" and "Dock 3").
 * - `name` (a person): every part of the name is present as a word. A
 *   different spelling ("Jon" for "John") is a mismatch.
 */
export function valueInWords(kind: GroundedKind, value: string | number, words: string): boolean {
  if (kind === "number") {
    const n = typeof value === "number" ? value : Number(String(value).trim().replace(",", "."));
    return numberInWords(n, words);
  }
  const w = foldForMatch(words);
  const v = foldForMatch(String(value));
  if (v === "" || w === "") return false;
  if (kind === "name") return v.split(" ").every((part) => hasPhrase(w, part));
  if (hasPhrase(w, v)) return true;
  // "Dock3" for "Dock 3" (and back): spaces between the value's letters are optional, word edges are not.
  const compact = v.replace(/ /g, "");
  if (compact.length < 4) return false;
  const loose = [...compact].map(escapeRe).join(" ?");
  return new RegExp(`(?:^| )${loose}s?(?= |$)`).test(w);
}
