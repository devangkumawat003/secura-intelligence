import { describe, expect, it } from "vitest";
import { chunks, inChunks, MAX_ROWS, pageRange, selectAll, selectIn } from "./paging";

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

  it("refuses a query builder with no order (pages could skip or repeat rows)", async () => {
    const unordered = () => Object.assign(Promise.resolve({ data: [], error: null }), { url: new URL("https://x.test/rest/v1/claim?select=id") });
    await expect(selectAll(unordered, { what: "facts" })).rejects.toThrow("order the query by a unique key");
    const ordered = () => Object.assign(Promise.resolve({ data: [1], error: null }), { url: new URL("https://x.test/rest/v1/claim?select=id&order=id.asc") });
    expect(await selectAll(ordered)).toEqual([1]);
  });
});

describe("selectIn / inChunks (long id lists, remediation plan Phase 6)", () => {
  it("chunks distinct values", () => {
    expect(chunks(["a", "b", "a", "c"], 2)).toEqual([["a", "b"], ["c"]]);
    expect(chunks([], 2)).toEqual([]);
  });

  it("reads every chunk, each paged past 1000 rows", async () => {
    const ids = Array.from({ length: 400 }, (_, i) => `id${i}`);
    const seen: number[] = [];
    const rows = await selectIn(ids, (chunk, from, to) => {
      seen.push(chunk.length);
      // each chunk "has" 1200 rows
      return Promise.resolve({ data: table(1200).slice(from, to + 1).map((n) => `${chunk[0]}:${n}`), error: null });
    }, { size: 150 });
    expect(rows).toHaveLength(3 * 1200);
    expect(seen.filter((n) => n === 150)).toHaveLength(4);
  });

  it("fails on a chunk's error", async () => {
    await expect(selectIn(["a"], () => Promise.resolve({ data: null, error: { message: "boom" } }), { what: "facts" })).rejects.toThrow("Could not load facts: boom");
  });

  it("inChunks joins every chunk's rows", async () => {
    expect(await inChunks(["a", "b", "c"], async (c) => c.map((x) => x.toUpperCase()), { size: 2 })).toEqual(["A", "B", "C"]);
  });
});
