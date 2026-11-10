/**
 * A small, strict CSV reader (RFC 4180) for imports (FR-SRC-8): commas,
 * double-quoted fields with "" escapes, commas and line breaks inside quotes,
 * CRLF / LF / CR line ends, a UTF-8 byte-order mark at the start. Blank lines
 * are skipped. Pure: no I/O.
 */

export type CsvRecord = {
  /** The line in the file where this record starts (1 = first line). */
  line: number;
  cells: string[];
};

export type CsvParseResult = { ok: true; records: CsvRecord[] } | { ok: false; message: string };

const BOM = "﻿";

export function parseCsv(input: string): CsvParseResult {
  const text = input.startsWith(BOM) ? input.slice(1) : input;
  const records: CsvRecord[] = [];
  let cells: string[] = [];
  let cell = "";
  let inQuotes = false;
  let quotedCell = false; // the current cell was quoted (so "" is a real empty value)
  let line = 1;
  let recordLine = 1;
  let quoteOpenedOn = 1;

  const endCell = () => {
    cells.push(cell);
    cell = "";
    quotedCell = false;
  };
  const endRecord = () => {
    endCell();
    const blank = cells.length === 1 && cells[0] === "";
    if (!blank) records.push({ line: recordLine, cells });
    cells = [];
  };

  for (let i = 0; i < text.length; i++) {
    const ch = text[i];
    if (inQuotes) {
      if (ch === '"') {
        if (text[i + 1] === '"') {
          cell += '"';
          i++;
        } else {
          inQuotes = false;
        }
      } else {
        if (ch === "\n" || (ch === "\r" && text[i + 1] !== "\n")) line++;
        cell += ch;
      }
      continue;
    }
    if (ch === '"') {
      if (cell.trim() === "" && !quotedCell) {
        // Opening quote (spaces before it are dropped).
        cell = "";
        inQuotes = true;
        quotedCell = true;
        quoteOpenedOn = line;
      } else {
        return { ok: false, message: `Line ${line} has a quote mark in the middle of a value. Put the whole value in quotes.` };
      }
    } else if (ch === ",") {
      endCell();
    } else if (ch === "\r" || ch === "\n") {
      if (ch === "\r" && text[i + 1] === "\n") i++;
      endRecord();
      line++;
      recordLine = line;
    } else {
      if (quotedCell && ch !== " " && ch !== "\t") {
        return { ok: false, message: `Line ${line} has text after a closing quote mark.` };
      }
      if (!quotedCell) cell += ch;
    }
  }
  if (inQuotes) {
    return { ok: false, message: `A quote mark opened on line ${quoteOpenedOn} is never closed.` };
  }
  if (cell !== "" || cells.length > 0 || quotedCell) endRecord();
  return { ok: true, records };
}
