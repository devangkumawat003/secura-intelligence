import { z } from "zod";
import { findDockWords, type DockWords, type RegisterRecordInput } from "@/modules/tenders";
import { isPublicSafetyOperator, type OperatorClasses } from "@/modules/waivers";
import { DOCK_ONLY_AIRCRAFT, keywordsFor } from "./keywords";

/**
 * Drone operator permit lists published by aviation authorities (owner, 18 Nov 2026): ENAC Italy's unified operator
 * list (an HTML table), ILT Netherlands' Specific-category operators (a CSV file linked from its data page) and CASA
 * Australia's ReOC holders (a search page, read as markdown through Firecrawl). One generic `list_page` connector:
 * the register row's `config` says the format, the columns and the filters, so a new country is configuration.
 *
 * Kept, as for the FAA list: public-safety operators (`operator_classes` plus the native agency words of the list's
 * language) and any row whose aircraft or notes name a dock or a dock-only aircraft (ENAC: "DJI Dock 3 - Matrice 4TD").
 * A permit is evidence of a programme, never of how many docks: the page carries only the register's own columns.
 * Pure; each format tested on a small copy of the live page's shape (18 Nov 2026).
 */
export const permitListConfigSchema = z.object({
  /** Short register name on each record, e.g. enac_it. */
  register: z.string().regex(/^[a-z0-9_]{2,40}$/),
  /** The list's own title, as the publisher writes it (first line of every saved page). */
  listName: z.string().min(3),
  publisher: z.string().min(2),
  /** The language the list is written in (native agency words, title translation). */
  language: z.string().regex(/^[a-z]{2}$/),
  format: z.enum(["html_table", "csv", "label_blocks"]),
  /** `firecrawl` for a site that refuses this host (casa.gov.au). */
  fetch: z.enum(["direct", "firecrawl"]).default("direct"),
  encoding: z.string().default("utf-8"),
  /** csv: the source address is a page linking a dated CSV; the first link matching this pattern is read. */
  csvLinkPattern: z.string().optional(),
  delimiter: z.string().length(1).default(","),
  /** Removed from each header cell (ILT headers end in "[kolom=J][filter=N]"). */
  headerCleanPattern: z.string().optional(),
  /** label_blocks: one search per word (`?<searchParam>=<word>`), up to `maxPagesPerSearch` result pages each. */
  searchParam: z.string().optional(),
  searchWords: z.array(z.string().min(2)).default([]),
  pageParam: z.string().default("page"),
  maxPagesPerSearch: z.number().int().min(1).max(20).default(3),
  /** label_blocks: the line that starts each holder ("### "), and the field labels inside a block. */
  blockStart: z.string().default("### "),
  labels: z.array(z.string()).default([]),
  /** Header (or label) names; "@heading" = a block's heading line. */
  columns: z.object({ reference: z.string(), operator: z.string(), issuedOn: z.string().optional(), expiresOn: z.string().optional() }),
  /** Columns read for dock words (aircraft model, remarks). */
  dockColumns: z.array(z.string()).default([]),
  /** Skip a row when a column matches ("@row" = the table row's own attributes, e.g. ENAC's "Cancellato"). */
  skipWhen: z.array(z.object({ column: z.string(), pattern: z.string() })).default([]),
  /** Removed from the operator cell (ENAC appends the operator's certified e-mail: "pec: …"). */
  operatorStripPattern: z.string().optional(),
  /** Extra operator words for this list, and extra exclusions (legal forms such as "s r l"). */
  include: z.array(z.string().min(2)).default([]),
  exclude: z.array(z.string().min(2)).default([]),
  /** The saved address of one row; `{ref}` = the reference (the list itself opens there). */
  rowUrl: z.string().includes("{ref}"),
  /** The register's own word for one entry, stored as the notice type. */
  noticeType: z.string().optional(),
});
export type PermitListConfig = z.infer<typeof permitListConfigSchema>;

/** One row: its cells in the list's order, header → value. */
export type PermitRow = { cells: [string, string][]; rowAttrs: string };

const decode = (s: string) =>
  s
    .replace(/<br\s*\/?>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&nbsp;| /g, " ")
    .replace(/&amp;/g, "&")
    .replace(/&#0?39;|&apos;/g, "'")
    .replace(/&quot;/g, '"')
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/\s+/g, " ")
    .trim();

const cleanHeader = (h: string, pattern?: string) => (pattern ? h.replace(new RegExp(pattern), "") : h).replace(/^﻿/, "").trim();

/** An HTML table: the header row's `th` cells name the columns; every row of `td` cells is a row. */
export function parseHtmlTable(html: string, headerCleanPattern?: string): { rows: PermitRow[]; unreadable: number } {
  let header: string[] | null = null;
  const rows: PermitRow[] = [];
  let unreadable = 0;
  for (const m of html.matchAll(/<tr([^>]*)>([\s\S]*?)<\/tr\s*>/gi)) {
    const body = m[2] ?? "";
    const th = [...body.matchAll(/<th[^>]*>([\s\S]*?)<\/th>/gi)].map((x) => cleanHeader(decode(x[1] ?? ""), headerCleanPattern));
    if (th.length && !header) {
      header = th;
      continue;
    }
    const td = [...body.matchAll(/<td[^>]*>([\s\S]*?)<\/td>/gi)].map((x) => x[1] ?? "");
    if (!td.length || !header) continue;
    if (td.length !== header.length) {
      unreadable += 1;
      continue;
    }
    rows.push({ cells: header.map((h, i): [string, string] => [h, td[i] ?? ""]), rowAttrs: (m[1] ?? "").trim() });
  }
  // Cells stay as HTML here so `operatorStripPattern` can see line breaks; `rowValues` decodes them.
  return { rows, unreadable };
}

/** A delimited file with a header line; quoted fields may hold the delimiter, quotes ("") and line breaks. */
export function parseCsv(text: string, delimiter: string, headerCleanPattern?: string): { rows: PermitRow[]; unreadable: number } {
  const records: string[][] = [];
  let field = "";
  let rec: string[] = [];
  let quoted = false;
  const src = text.replace(/^﻿/, "");
  for (let i = 0; i < src.length; i++) {
    const ch = src[i];
    if (quoted) {
      if (ch === '"' && src[i + 1] === '"') {
        field += '"';
        i++;
      } else if (ch === '"') quoted = false;
      else field += ch;
    } else if (ch === '"' && field === "") quoted = true;
    else if (ch === delimiter) {
      rec.push(field);
      field = "";
    } else if (ch === "\n" || ch === "\r") {
      if (ch === "\r" && src[i + 1] === "\n") i++;
      rec.push(field);
      records.push(rec);
      rec = [];
      field = "";
    } else field += ch;
  }
  if (field !== "" || rec.length) {
    rec.push(field);
    records.push(rec);
  }
  const [head, ...body] = records.filter((r) => r.some((c) => c.trim() !== ""));
  if (!head) return { rows: [], unreadable: 0 };
  const header = head.map((h) => cleanHeader(h, headerCleanPattern));
  let unreadable = 0;
  const rows: PermitRow[] = [];
  for (const r of body) {
    if (r.length < header.length - 1 || r.length > header.length) {
      unreadable += 1;
      continue;
    }
    rows.push({ cells: header.map((h, i): [string, string] => [h, (r[i] ?? "").trim()]), rowAttrs: "" });
  }
  return { rows, unreadable };
}

/**
 * Label/value blocks (a search page rendered as markdown): each block starts with `blockStart` + the holder's name,
 * then each label on its own line with its value on the next non-empty line.
 */
export function parseLabelBlocks(markdown: string, blockStart: string, labels: readonly string[]): { rows: PermitRow[]; unreadable: number } {
  const rows: PermitRow[] = [];
  let unreadable = 0;
  const parts = markdown.split(new RegExp(`\\n${blockStart.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}`)).slice(1);
  for (const part of parts) {
    const lines = part.split("\n").map((l) => l.trim());
    const heading = lines[0] ?? "";
    if (!heading) {
      unreadable += 1;
      continue;
    }
    const cells: [string, string][] = [["@heading", heading]];
    for (let i = 1; i < lines.length; i++) {
      const label = labels.find((l) => l === lines[i]);
      if (!label) continue;
      const value = lines.slice(i + 1).find((l) => l !== "");
      if (value !== undefined && !labels.includes(value)) cells.push([label, value]);
    }
    rows.push({ cells, rowAttrs: "" });
  }
  return { rows, unreadable };
}

/** "Showing 1 - 10 of 7 results" → is there another page? */
export function hasNextResultPage(markdown: string): boolean {
  const m = /Showing\s+\d+\s*-\s*(\d+)\s+of\s+([\d,]+)\s+results/i.exec(markdown);
  return !!m && Number(m[1]) < Number((m[2] ?? "0").replace(/,/g, ""));
}

const MONTHS = ["january", "february", "march", "april", "may", "june", "july", "august", "september", "october", "november", "december"];

/** 17/11/2026, 17-11-2026, 2026-11-17 or 4 July 2025 → 2026-11-17; anything else → null (never guessed). */
export function permitDay(raw: string | null | undefined): string | null {
  const s = (raw ?? "").trim();
  let m = /^(\d{4})-(\d{2})-(\d{2})/.exec(s);
  if (m) return `${m[1]}-${m[2]}-${m[3]}`;
  m = /^(\d{1,2})[/.-](\d{1,2})[/.-](\d{4})$/.exec(s);
  if (m) return `${m[3]}-${(m[2] ?? "").padStart(2, "0")}-${(m[1] ?? "").padStart(2, "0")}`;
  m = /^(\d{1,2})\s+([A-Za-z]+)\s+(\d{4})$/.exec(s);
  const month = m ? MONTHS.indexOf((m[2] ?? "").toLowerCase()) : -1;
  if (m && month >= 0) return `${m[3]}-${String(month + 1).padStart(2, "0")}-${(m[1] ?? "").padStart(2, "0")}`;
  return null;
}

const escape = (w: string) => w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
/** Dock-only aircraft as whole tokens, spaces optional ("Matrice 4TD", "MATRICE 4TD", "M3DT–DOCK2"). */
const AIRCRAFT_RE = new RegExp(`(?<![A-Za-z0-9])(?:${[...DOCK_ONLY_AIRCRAFT].sort((a, b) => b.length - a.length).map((a) => escape(a).replace(/\s+/g, "\\s*")).join("|")})(?![A-Za-z0-9])`, "i");
const DOCK_RE = /\bdock(?:\s*\d)?\b/i;

/** Does this text name a dock or a dock-only aircraft? */
export const namesDock = (text: string) => DOCK_RE.test(text) || AIRCRAFT_RE.test(text);

/** The dock words of a permit page: tenders' `findDockWords`, plus a dock-only DJI aircraft with its own words. */
export function permitDockWords(text: string): DockWords[] {
  const found = findDockWords(text);
  if (found.some((d) => d.vendor === "DJI")) return found;
  const m = AIRCRAFT_RE.exec(text);
  if (!m) return found;
  const line = text.slice(text.lastIndexOf("\n", m.index) + 1, text.indexOf("\n", m.index) === -1 ? text.length : text.indexOf("\n", m.index)).trim();
  return [{ vendor: "DJI", words: line }, ...found.filter((d) => d.vendor !== "Dock (maker not named)")];
}

export type PermitPage = { url: string; title: string; publisher: string; publishDate: string | null; language: string; text: string; record: RegisterRecordInput };
export type PermitVerdict = { keep: false; why: "skipped" | "unreadable" | "not_public_safety" } | { keep: true; why: "public_safety" | "dock"; page: PermitPage };

const ISO3: Record<string, string> = { en: "eng", it: "ita", nl: "nld", es: "spa", fr: "fra", de: "deu" };

/** The row's decoded values by column name. */
export function rowValues(row: PermitRow, cfg: Pick<PermitListConfig, "columns" | "operatorStripPattern">): Map<string, string> {
  const out = new Map<string, string>();
  for (const [h, raw] of row.cells) {
    const html = h === cfg.columns.operator && cfg.operatorStripPattern ? raw.replace(new RegExp(cfg.operatorStripPattern, "is"), "") : raw;
    out.set(h, decode(html));
  }
  return out;
}

/** Keep or skip one row, and the page and record for a kept one. */
export function permitRowVerdict(row: PermitRow, cfg: PermitListConfig, ctx: { classes: OperatorClasses; country: string | null; sourceUrl: string }): PermitVerdict {
  for (const s of cfg.skipWhen) {
    const value = s.column === "@row" ? row.rowAttrs : (row.cells.find(([h]) => h === s.column)?.[1] ?? "");
    if (new RegExp(s.pattern, "i").test(value)) return { keep: false, why: "skipped" };
  }
  const v = rowValues(row, cfg);
  const reference = v.get(cfg.columns.reference)?.trim() ?? "";
  const operator = v.get(cfg.columns.operator)?.trim() ?? "";
  if (!reference || !operator) return { keep: false, why: "unreadable" };
  const dock = cfg.dockColumns.some((c) => namesDock(v.get(c) ?? ""));
  const classes: OperatorClasses = {
    include: [...ctx.classes.include, ...keywordsFor(cfg.language).agency, ...cfg.include],
    exclude: [...ctx.classes.exclude, ...cfg.exclude],
  };
  const publicSafety = isPublicSafetyOperator(operator, classes);
  if (!dock && !publicSafety) return { keep: false, why: "not_public_safety" };
  const issuedOn = cfg.columns.issuedOn ? permitDay(v.get(cfg.columns.issuedOn)) : null;
  const expiresOn = cfg.columns.expiresOn ? permitDay(v.get(cfg.columns.expiresOn)) : null;
  const title = `${cfg.listName}: ${operator} (${reference})`;
  const lines = [
    `${cfg.listName} (${cfg.publisher})`,
    // A block's heading (the holder's name) has no label on the page, so it is written as it stands.
    ...[...v.entries()].filter(([, val]) => val !== "").map(([h, val]) => (h === "@heading" ? val : `${h}: ${val}`)),
    "",
    `Source: ${ctx.sourceUrl}`,
  ];
  const text = lines.join("\n");
  const country = ctx.country && /^[A-Z]{2}$/.test(ctx.country) ? ctx.country : null;
  return {
    keep: true,
    why: dock ? "dock" : "public_safety",
    page: {
      url: cfg.rowUrl.replace("{ref}", encodeURIComponent(reference)),
      title,
      publisher: cfg.publisher,
      publishDate: issuedOn,
      language: cfg.language,
      text,
      record: {
        kind: "waiver",
        register: cfg.register,
        titleLanguage: ISO3[cfg.language] ?? null,
        fields: {
          reference,
          noticeType: cfg.noticeType ?? null,
          title,
          partyName: operator,
          country,
          lifecycle: null,
          publishedOn: issuedOn,
          deadlineAt: null,
          awardedOn: null,
          contractEnd: null,
          amount: null,
          currency: null,
          cpvCodes: [],
          supplierNames: [],
          dockWords: permitDockWords(text),
          issuedOn,
          expiresOn,
          waiverSections: [],
        },
      },
    },
  };
}
