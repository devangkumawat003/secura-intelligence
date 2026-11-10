import { z } from "zod";
import { AGENCY_TYPES, type AgencyType } from "@/modules/accounts";
import { parseCsv } from "./csv";

/**
 * Universe import (owner decision 10, FR-SRC-8): one CSV row = one agency.
 * Columns: name, country (two-letter code), agency_type, native_name, domain,
 * region, source_list, parent (all but name and country optional). `parent` is
 * the parent body's name as written (e.g. "Bayerische Polizei"); the import links
 * the new agency to it when it finds exactly one agency of that name in the country. Every row is
 * checked here and gets its problems in plain words. Pure: no I/O.
 */

export const UNIVERSE_MAX_ROWS = 5000;
export const UNIVERSE_MAX_BYTES = 5 * 1024 * 1024;

export const UNIVERSE_COLUMNS = ["name", "country", "agency_type", "native_name", "domain", "region", "source_list", "parent"] as const;
export type UniverseColumn = (typeof UNIVERSE_COLUMNS)[number];
export const UNIVERSE_REQUIRED_COLUMNS = ["name", "country"] as const satisfies readonly UniverseColumn[];

/** The checked values of one row (stored as import_row.parsed). */
export type UniverseRow = {
  name: string;
  country: string;
  agency_type: AgencyType | null;
  native_name: string | null;
  domain: string | null;
  region: string | null;
  source_list: string | null;
  parent: string | null;
};

/** One row ready for add_import_rows: raw cells as uploaded, checked values or an error. */
export type CheckedRow = {
  row_number: number;
  raw: Record<string, string>;
  parsed: UniverseRow | null;
  error: string | null;
};

export type UniverseFileResult =
  | { ok: true; rows: CheckedRow[]; columns: string[]; ignoredColumns: string[] }
  | { ok: false; message: string };

/** "Agency Type " / "agency-type" → "agency_type". */
export function normaliseHeader(h: string): string {
  return h
    .trim()
    .toLowerCase()
    .replace(/[\s-]+/g, "_")
    .replace(/[^a-z0-9_]/g, "");
}

/** Lower-case host without scheme, "www.", port, path or trailing dot; null if empty. */
export function normaliseDomain(input: string): string | null {
  let s = input.trim().toLowerCase();
  if (!s) return null;
  s = s.replace(/^[a-z][a-z0-9+.-]*:\/\//, "");
  s = s.split(/[/?#]/)[0] ?? "";
  s = s.replace(/^[^@]*@/, "").replace(/:\d+$/, "").replace(/\.$/, "").replace(/^www\./, "");
  return s || null;
}

const DOMAIN_RE = /^(?=.{3,253}$)([a-z0-9¡-￿](?:[a-z0-9¡-￿-]{0,61}[a-z0-9¡-￿])?\.)+[a-z¡-￿]{2,63}$/;

/** "Police Local" / "police-local" → "police_local". */
export function normaliseAgencyType(input: string): string {
  return input.trim().toLowerCase().replace(/[\s-]+/g, "_");
}

const isAgencyType = (v: string): v is AgencyType => (AGENCY_TYPES as readonly string[]).includes(v);

/** Accent-free, lower-case, single-spaced: two rows with the same key are the same agency. */
export function duplicateKey(name: string, country: string): string {
  const n = name
    .normalize("NFD")
    .replace(/\p{Diacritic}/gu, "")
    .toLowerCase()
    .replace(/\s+/g, " ")
    .trim();
  return `${country}|${n}`;
}

const optionalText = (max: number, label: string) =>
  z
    .string()
    .trim()
    .max(max, `${label} is too long (at most ${max} characters).`)
    .transform((v) => (v === "" ? null : v));

const rowSchema = z.object({
  name: z
    .string()
    .trim()
    .min(1, "The name is empty.")
    .max(300, "The name is too long (at most 300 characters)."),
  country: z
    .string()
    .trim()
    .min(1, "The country is empty. Use a two-letter code like US or BE.")
    .transform((v) => v.toUpperCase())
    .pipe(z.string().regex(/^[A-Z]{2}$/, "The country must be a two-letter code like US or BE.")),
  agency_type: z
    .string()
    .transform((v) => normaliseAgencyType(v))
    .refine((v) => v === "" || isAgencyType(v), `The agency type is not one we know. Use one of: ${AGENCY_TYPES.join(", ")}.`)
    .transform((v): AgencyType | null => (isAgencyType(v) ? v : null)),
  native_name: optionalText(300, "The native name"),
  domain: z
    .string()
    .max(300, "The website is too long.")
    .transform((v) => normaliseDomain(v))
    .refine((v) => v === null || DOMAIN_RE.test(v), "The website does not look like a web address (e.g. police.example.gov)."),
  region: optionalText(120, "The region"),
  source_list: optionalText(200, "The source list"),
  parent: optionalText(300, "The parent name"),
});

/** Checks one row's cells (by column name). Returns the values or one plain-words problem. */
export function checkUniverseRow(cells: Partial<Record<UniverseColumn, string>>): { ok: true; row: UniverseRow } | { ok: false; error: string } {
  const input = Object.fromEntries(UNIVERSE_COLUMNS.map((c) => [c, cells[c] ?? ""]));
  const parsed = rowSchema.safeParse(input);
  if (!parsed.success) {
    const errors = parsed.error.issues.map((i) => i.message);
    return { ok: false, error: [...new Set(errors)].join(" ") };
  }
  return { ok: true, row: parsed.data };
}

/**
 * The whole file: size, header, row count, every row checked, and rows that
 * repeat an earlier row (same name and country) marked as such.
 * `row_number` is the line in the file (the header is line 1).
 */
export function checkUniverseFile(text: string, byteLength: number): UniverseFileResult {
  if (byteLength > UNIVERSE_MAX_BYTES) return { ok: false, message: "The file is larger than 5 MB. Split it into smaller files." };
  const parsed = parseCsv(text);
  if (!parsed.ok) return { ok: false, message: parsed.message };
  const [header, ...records] = parsed.records;
  if (!header) return { ok: false, message: "The file is empty." };

  const columns = header.cells.map(normaliseHeader);
  for (const required of UNIVERSE_REQUIRED_COLUMNS) {
    if (!columns.includes(required)) {
      return { ok: false, message: `The first line needs a column called "${required}". Columns: ${UNIVERSE_COLUMNS.join(", ")}.` };
    }
  }
  const seen = new Set<string>();
  for (const c of columns) {
    if (c && seen.has(c)) return { ok: false, message: `The column "${c}" appears twice in the first line.` };
    seen.add(c);
  }
  if (records.length === 0) return { ok: false, message: "The file has a header but no rows." };
  if (records.length > UNIVERSE_MAX_ROWS) {
    return { ok: false, message: `The file has ${records.length.toLocaleString("en-GB")} rows. At most ${UNIVERSE_MAX_ROWS.toLocaleString("en-GB")} can be imported at once.` };
  }

  const known = new Set<string>(UNIVERSE_COLUMNS);
  const ignoredColumns = columns.filter((c) => c && !known.has(c));
  const firstLine = new Map<string, number>();

  const rows = records.map((rec): CheckedRow => {
    const raw: Record<string, string> = {};
    header.cells.forEach((h, i) => {
      const key = h.trim() || `column_${i + 1}`;
      raw[key] = rec.cells[i] ?? "";
    });
    const cells: Partial<Record<UniverseColumn, string>> = {};
    columns.forEach((c, i) => {
      if (known.has(c)) cells[c as UniverseColumn] = rec.cells[i] ?? "";
    });

    const extra = rec.cells.slice(columns.length).some((v) => v.trim() !== "");
    if (extra) return { row_number: rec.line, raw, parsed: null, error: "This row has more values than the first line has columns." };

    const checked = checkUniverseRow(cells);
    if (!checked.ok) return { row_number: rec.line, raw, parsed: null, error: checked.error };

    const key = duplicateKey(checked.row.name, checked.row.country);
    const earlier = firstLine.get(key);
    if (earlier !== undefined) {
      return { row_number: rec.line, raw, parsed: null, error: `Same agency as line ${earlier}.` };
    }
    firstLine.set(key, rec.line);
    return { row_number: rec.line, raw, parsed: checked.row, error: null };
  });

  return { ok: true, rows, columns, ignoredColumns };
}
