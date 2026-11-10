import { describe, expect, it } from "vitest";
import { MAX_ROWS, pageRange, selectAll } from "./paging";

const table = (n: number) => Array.from({ length: n }, (_, i) => i);
const source = (rows: number[]) => (from: number, to: number) => Promise.resolve({ data: rows.slice(from, to + 1), error: null });

describe("NFR-12 paging", () => {
  it.each([0, 1, 999, 1000, 1001, 2500])("reads all %i rows, past the 1000-row cap", async (n) => {
    expect(await selectAll(source(table(n)))).toHaveLength(n);
  });

  it("fails loudly past its cap instead of cutting", async () => {
    await expect(selectAll(source(table(3 * MAX_ROWS)), { cap: 2000, what: "accounts" })).rejects.toThrow("More than 2000 accounts");
  });

  it("passes a database error on", async () => {
    await expect(selectAll(() => Promise.resolve({ data: null, error: { message: "boom" } }), { what: "leads" })).rejects.toThrow("Could not load leads: boom");
  });

  it.each([
    [1, 25, { from: 0, to: 24 }],
    [3, 25, { from: 50, to: 74 }],
    [0, 25, { from: 0, to: 24 }],
    [2, 5000, { from: 1000, to: 1999 }],
  ])("pageRange(%i, %i)", (p, s, want) => {
    expect(pageRange(p, s)).toEqual(want);
  });
});
