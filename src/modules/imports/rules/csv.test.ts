import { describe, expect, it } from "vitest";
import { parseCsv } from "./csv";

const cells = (text: string) => {
  const r = parseCsv(text);
  if (!r.ok) throw new Error(r.message);
  return r.records.map((x) => x.cells);
};

describe("parseCsv (FR-SRC-8 CSV upload)", () => {
  it.each([
    ["plain commas", "a,b,c\n1,2,3", [["a", "b", "c"], ["1", "2", "3"]]],
    ["CRLF line ends", "a,b\r\n1,2\r\n", [["a", "b"], ["1", "2"]]],
    ["old Mac CR line ends", "a,b\r1,2", [["a", "b"], ["1", "2"]]],
    ["UTF-8 BOM is dropped", "﻿name,country\nX,US", [["name", "country"], ["X", "US"]]],
    ["quoted comma", 'name\n"Police, City of"', [["name"], ["Police, City of"]]],
    ["escaped quotes", 'a\n"He said ""hi"""', [["a"], ['He said "hi"']]],
    ["line break inside quotes", 'a,b\n"line 1\nline 2",x', [["a", "b"], ["line 1\nline 2", "x"]]],
    ["empty cells kept", "a,b,c\n,,", [["a", "b", "c"], ["", "", ""]]],
    ["blank lines skipped", "a\n\n1\n\n", [["a"], ["1"]]],
    ["trailing empty cell", "a,b\n1,", [["a", "b"], ["1", ""]]],
    ["accents and non-Latin text", "name\nPolícia Municipal\n警視庁", [["name"], ["Polícia Municipal"], ["警視庁"]]],
    ["spaces before an opening quote", 'a,b\n1, "x, y"', [["a", "b"], ["1", "x, y"]]],
  ])("%s", (_label, text, expected) => {
    expect(cells(text)).toEqual(expected);
  });

  it("records the line each record starts on (multi-line cells count)", () => {
    const r = parseCsv('h\n"a\nb"\nc');
    expect(r.ok && r.records.map((x) => x.line)).toEqual([1, 2, 4]);
  });

  it.each([
    ["unclosed quote", 'a\n"never closed', /never closed/],
    ["quote in the middle", 'a\nab"c', /middle of a value/],
    ["text after closing quote", 'a\n"ab"c', /after a closing quote/],
  ])("refuses %s in plain words", (_label, text, message) => {
    const r = parseCsv(text);
    expect(r.ok).toBe(false);
    if (!r.ok) expect(r.message).toMatch(message);
  });

  it("an empty file has no records", () => {
    expect(cells("")).toEqual([]);
    expect(cells("﻿")).toEqual([]);
  });
});
