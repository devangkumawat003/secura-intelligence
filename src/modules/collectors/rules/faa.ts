import { z } from "zod";

/**
 * The FAA's "Part 107 Waivers Issued" list (P9d), pure. The page is an HTML
 * table, newest first, 25 rows a page (`?page=N`, 0-based):
 *   Date of Issuance | Expiration Date | Company Name | Responsible Person (a link
 *   to the Certificate of Waiver PDF) | Waivered Regulation
 * Cells are matched by their `headers` attribute (the FAA's own column ids),
 * not by position, so a reordered table still parses. A row we cannot read is
 * counted, never guessed.
 */
export const FAA_WAIVERS_URL = "https://www.faa.gov/uas/commercial_operators/part_107_waivers/waivers_issued";
export const FAA_ORIGIN = "https://www.faa.gov";

/** The data source's config (Settings › Data sources): how many list pages a sync may read, and how far back the first sync goes. */
export const faaConfigSchema = z.object({
  maxPages: z.number().int().min(1).max(100).default(10),
  firstRunDays: z.number().int().min(1).max(3650).default(90),
});

export type FaaWaiverRow = {
  issuedOn: string;
  expiresOn: string | null;
  operator: string;
  responsiblePerson: string | null;
  regulations: string;
  pdfUrl: string;
  waiverNumber: string | null;
};

export type FaaListPage = { rows: FaaWaiverRow[]; unreadable: number; lastPage: number | null };

const decode = (s: string) =>
  s
    .replace(/<[^>]+>/g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&#0?39;|&apos;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&nbsp;/g, " ")
    .replace(/\s+/g, " ")
    .trim();

function cell(row: string, field: string): string | null {
  const re = new RegExp(`<td[^>]*headers="view-field-${field}-table-column"[^>]*>([\\s\\S]*?)</td>`, "i");
  return re.exec(row)?.[1] ?? null;
}

const isoDay = (html: string | null): string | null => {
  if (!html) return null;
  const m = /datetime="(\d{4}-\d{2}-\d{2})/.exec(html) ?? /\b(\d{4}-\d{2}-\d{2})\b/.exec(html);
  return m?.[1] ?? null;
};

export function parseFaaWaiverList(html: string): FaaListPage {
  const start = html.search(/<table[^>]*>/i);
  const end = html.indexOf("</table>", start);
  const table = start >= 0 && end > start ? html.slice(start, end) : "";
  const rows: FaaWaiverRow[] = [];
  let unreadable = 0;
  for (const m of table.matchAll(/<tr[^>]*>([\s\S]*?)<\/tr>/gi)) {
    const row = m[1] ?? "";
    if (!/<td/i.test(row)) continue; // the header row
    const issuedOn = isoDay(cell(row, "issue-date"));
    const operator = decode(cell(row, "company-name") ?? "");
    const personCell = cell(row, "responsible-person") ?? "";
    const href = /href="([^"]+\.pdf)"/i.exec(personCell)?.[1] ?? null;
    if (!issuedOn || !operator || !href) {
      unreadable += 1;
      continue;
    }
    const pdfUrl = href.startsWith("http") ? href : `${FAA_ORIGIN}${href.startsWith("/") ? "" : "/"}${href}`;
    rows.push({
      issuedOn,
      expiresOn: isoDay(cell(row, "expiration-date")),
      operator,
      responsiblePerson: decode(personCell.replace(/\(pdf\)/i, "")) || null,
      regulations: decode(cell(row, "waivered-regulation") ?? ""),
      pdfUrl,
      waiverNumber: /\b(107W-\d{4}-\d{4,6})\b/i.exec(href)?.[1]?.toUpperCase() ?? null,
    });
  }
  const last = /href="\?page=(\d+)"[^>]*title="Go to last page"/i.exec(html)?.[1];
  return { rows, unreadable, lastPage: last ? Number(last) : null };
}

/** The certificate's own words for its waiver number and its effective dates, read from the PDF text. */
export function certificateFacts(text: string): { waiverNumber: string | null; numberWords: string | null; effectiveWords: string | null } {
  const num = /Waiver Number:\s*(107W-\d{4}-\d{4,6})/i.exec(text);
  const eff = /This Certificate of Waiver is effective from [^.]+?(?=, and is subject|\.)/i.exec(text);
  return { waiverNumber: num?.[1]?.toUpperCase() ?? null, numberWords: num?.[0] ?? null, effectiveWords: eff?.[0] ?? null };
}
