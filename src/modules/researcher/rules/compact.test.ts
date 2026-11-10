import { describe, expect, it } from "vitest";
import { compact, compactJson } from "./compact";

describe("compact (tool outputs)", () => {
  it("cuts lists and says how many more", () => {
    expect(compact([1, 2, 3, 4], { maxRows: 2 })).toEqual([1, 2, "… 2 more"]);
  });
  it("cuts long strings", () => {
    expect(compact("abcdefghij", { maxString: 5 })).toBe("abcd…");
  });
  it("drops empty fields and functions", () => {
    expect(compact({ a: null, b: "", c: [], d: () => 1, e: 0 })).toEqual({ e: 0 });
  });
  it("flattens past the depth", () => {
    expect(compact({ a: { b: { c: [1] } } }, { maxDepth: 2 })).toEqual({ a: { b: "{…}" } });
  });
  it("never returns more than maxChars", () => {
    const big = Array.from({ length: 500 }, (_, i) => ({ id: i, text: "x".repeat(300) }));
    expect(compactJson(big, { maxChars: 2000 }).length).toBeLessThanOrEqual(2000);
  });
});
