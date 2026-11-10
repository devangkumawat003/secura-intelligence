import { describe, expect, it } from "vitest";
import { checkQuote } from "@/modules/extraction";
import { buildParagraphs, sliceSelection, splitParagraphs } from "./segments";

const TEXT = "Guarda Regional do Tejo starts a pilot.\n\nCommander Miguel Costa said\nthe GRT uses two docks.";

describe("splitParagraphs", () => {
  it("cuts at blank lines and keeps offsets", () => {
    const ps = splitParagraphs(TEXT);
    expect(ps).toHaveLength(2);
    expect(TEXT.slice(ps[0]?.start, ps[0]?.end)).toBe("Guarda Regional do Tejo starts a pilot.");
    expect(TEXT.slice(ps[1]?.start, ps[1]?.end)).toBe("Commander Miguel Costa said\nthe GRT uses two docks.");
  });
  it("handles empty text", () => {
    expect(splitParagraphs("")).toEqual([]);
  });
});

describe("buildParagraphs", () => {
  it("cuts segments at highlight boundaries and records overlaps", () => {
    const org = { id: "org", start: 0, end: 23 };
    const nameAt = TEXT.indexOf("Miguel Costa");
    const name = { id: "name", start: nameAt, end: nameAt + "Miguel Costa".length };
    const overlap = { id: "both", start: TEXT.indexOf("Commander"), end: nameAt + "Miguel".length };
    const [p1, p2] = buildParagraphs(TEXT, [org, name, overlap]);
    expect(p1?.segments.map((s) => [TEXT.slice(s.start, s.end), s.ids])).toEqual([
      ["Guarda Regional do Tejo", ["org"]],
      [" starts a pilot.", []],
    ]);
    expect(p2?.segments.map((s) => [TEXT.slice(s.start, s.end), s.ids])).toEqual([
      ["Commander ", ["both"]],
      ["Miguel", ["name", "both"]],
      [" Costa", ["name"]],
      [" said\nthe GRT uses two docks.", []],
    ]);
  });
  it("ignores out-of-range highlights", () => {
    const [p1] = buildParagraphs("abc", [{ id: "x", start: 2, end: 10 }]);
    expect(p1?.segments).toEqual([{ start: 0, end: 3, ids: [] }]);
  });
});

describe("sliceSelection", () => {
  it("trims whitespace and takes 30-char anchors", () => {
    const start = TEXT.indexOf(" Miguel");
    const slice = sliceSelection(TEXT, start, start + " Miguel Costa ".length);
    expect(slice?.rawText).toBe("Miguel Costa");
    const s0 = slice?.start ?? 0;
    expect(slice?.prefix).toBe(TEXT.slice(s0 - 30, s0));
    expect(slice?.suffix).toBe(" said\nthe GRT uses two docks.".slice(0, 30));
  });
  it("returns null for a whitespace-only selection", () => {
    expect(sliceSelection(TEXT, 39, 41)).toBeNull();
  });
  it("round-trips through checkQuote to the same offsets", () => {
    const repeated = "GRT pilot. Later the GRT expanded.";
    const at = repeated.lastIndexOf("GRT");
    const slice = sliceSelection(repeated, at, at + 3);
    expect(slice).not.toBeNull();
    const hit = checkQuote({ pageText: repeated, quote: slice?.rawText ?? "", prefix: slice?.prefix, suffix: slice?.suffix });
    expect(hit).toMatchObject({ found: true, start: at, end: at + 3, occurrences: 2 });
  });
});
