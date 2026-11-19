/**
 * The page date a page states in its own words, for sites that put it in the text and not in the HTML head
 * (S-local-100, 19 Nov 2026). Pure, no I/O. Used by the save path when the metadata gives no date, and by the
 * one-off backfill of pages saved before (through `set_page_date`).
 *
 * - **TED** (ted.europa.eu notice pages, HTML / PDF / machine-translated HTML): the eForms "Notice information"
 *   line "Publication date: 01/09/2026" in the page's language ("Data publikacji", "Datum zveřejnění", …), or the
 *   older notices' header "OJ S 206/2021 22/10/2021" (issue/year, then the publication day). Lines such as
 *   "Estimated date of publication of a contract notice…" do not start with the label and are never read.
 * - **gov.pl** (www.gov.pl/web/<office>/<article>): the article's date line "24.02.2026", alone on a line among the
 *   first lines of the text. Listing pages (news lists, paged or filtered addresses) are skipped.
 *
 * Two different dates on one page → no date (never guess). The returned `words` are copied from the text, so a
 * quote check finds them on the saved snapshot.
 */

export type StatedPageDate = { date: string; words: string; rule: "ted_publication_date" | "ted_oj_header" | "gov_pl_date_line" };

/** "Publication date" as the eForms notice viewer writes it, per TED language (the line starts with it). */
export const TED_PUBLICATION_DATE_LABELS = [
  "Publication date", // en
  "Data publikacji", // pl
  "Datum zveřejnění", // cs
  "Offentliggørelsesdato", // da
  "Fecha de publicación", // es
  "Datum van bekendmaking", // nl
  "Datum der Veröffentlichung", // de
  "Veröffentlichungsdatum", // de (older viewer)
  "Date de publication", // fr
  "Data di pubblicazione", // it
  "Data de publicação", // pt
  "Dátum uverejnenia", // sk
  "Datum objave", // sl, hr
  "Közzététel dátuma", // hu
  "Data publicării", // ro
  "Дата на публикуване", // bg
  "Ημερομηνία δημοσίευσης", // el
  "Julkaisupäivä", // fi
  "Publiceringsdatum", // sv
  "Datum för offentliggörande", // sv (older viewer)
  "Avaldamise kuupäev", // et
  "Publicēšanas datums", // lv
  "Paskelbimo data", // lt
  "Data tal-pubblikazzjoni", // mt
  "Dáta foilsithe", // ga
] as const;

const escapeRe = (s: string) => s.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

/** "dd/mm/yyyy" (TED) or "dd.mm.yyyy" (gov.pl) → ISO, only for a real calendar day. */
function isoDay(d: string, m: string, y: string): string | null {
  const day = Number(d);
  const month = Number(m);
  const year = Number(y);
  if (!(year >= 1990 && year <= 2100 && month >= 1 && month <= 12 && day >= 1 && day <= 31)) return null;
  const dt = new Date(Date.UTC(year, month - 1, day));
  if (dt.getUTCFullYear() !== year || dt.getUTCMonth() !== month - 1 || dt.getUTCDate() !== day) return null;
  return `${y}-${m.padStart(2, "0")}-${d.padStart(2, "0")}`;
}

function hostAndPath(url: string): { host: string; path: string; search: string } | null {
  try {
    const u = new URL(url);
    return { host: u.hostname.toLowerCase().replace(/^www\./, ""), path: u.pathname, search: u.search };
  } catch {
    return null;
  }
}

/** One date for the page, or null when none or two different ones were found. */
function single(found: StatedPageDate[]): StatedPageDate | null {
  const dates = new Set(found.map((f) => f.date));
  return dates.size === 1 ? (found[0] ?? null) : null;
}

const TED_LABEL_RE = new RegExp(
  `^[\\s*_#>-]*(?:${TED_PUBLICATION_DATE_LABELS.map(escapeRe).join("|")})\\s*:\\s*\\**\\s*(\\d{2})/(\\d{2})/(\\d{4})`,
  "u",
);
/** "OJ S 206/2021 22/10/2021": the issue's year must be the day's year. */
const TED_OJ_RE = /OJ S (\d{1,3})\/(\d{4}) (\d{2})\/(\d{2})\/(\d{4})/u;

function tedDate(text: string): StatedPageDate | null {
  const lines = text.split("\n");
  const labelled: StatedPageDate[] = [];
  for (const line of lines) {
    const m = TED_LABEL_RE.exec(line);
    if (!m) continue;
    const date = isoDay(m[1]!, m[2]!, m[3]!); // groups 1–3 always match when the pattern matches
    if (date) labelled.push({ date, words: line.trim().replace(/^[\s*_#>-]+/u, "").replace(/\*+/gu, "").trim(), rule: "ted_publication_date" });
  }
  if (labelled.length) return single(labelled);
  const header: StatedPageDate[] = [];
  for (const line of lines.slice(0, 15)) {
    const m = TED_OJ_RE.exec(line);
    if (!m || m[2] !== m[5]) continue;
    const date = isoDay(m[3]!, m[4]!, m[5]!); // groups 1–5 always match when the pattern matches
    if (date) header.push({ date, words: m[0], rule: "ted_oj_header" });
  }
  return single(header);
}

const GOV_PL_DATE_LINE = /^(\d{2})\.(\d{2})\.(\d{4})$/u;
/** gov.pl addresses that list many articles (each with its own date). */
const GOV_PL_LIST_PATH = /\/(aktualnosci|wiadomosci|wiadomosci-wszystkie|komunikaty|ogloszenia)(\/|$)/u;

function govPlDate(path: string, search: string, text: string): StatedPageDate | null {
  if (!path.startsWith("/web/") || path.split("/").filter(Boolean).length < 3) return null; // /web/<office>/<article>
  if (GOV_PL_LIST_PATH.test(path) || /[?&](page|id)=/u.test(search)) return null;
  const first = text
    .split("\n")
    .map((l) => l.trim())
    .filter((l) => l !== "" && l !== "Powrót")
    .slice(0, 4);
  const found: StatedPageDate[] = [];
  for (const line of first) {
    const m = GOV_PL_DATE_LINE.exec(line);
    if (!m) continue;
    const date = isoDay(m[1]!, m[2]!, m[3]!); // groups 1–3 always match when the pattern matches
    if (date) found.push({ date, words: line, rule: "gov_pl_date_line" });
  }
  return found.length === 1 ? (found[0] ?? null) : null;
}

/** The page date stated in the page's own text, or null (other sites, no date, or two dates). */
export function statedPageDate(url: string, text: string): StatedPageDate | null {
  const at = hostAndPath(url);
  if (!at) return null;
  if (at.host === "ted.europa.eu") {
    // Notice pages only: a search result lists many notices.
    if (!/\/notice\//u.test(at.path)) return null;
    return tedDate(text);
  }
  if (at.host === "gov.pl") return govPlDate(at.path, at.search, text);
  return null;
}
