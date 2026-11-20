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

  it("reads the first page alone, then the next pages in parallel waves, in order (S-local-95)", async () => {
    const asked: number[] = [];
    const rows = table(6500);
    const counting = (from: number, to: number) => {
      asked.push(from);
      return Promise.resolve({ data: rows.slice(from, to + 1), error: null });
    };
    const got = await selectAll(counting, { cap: 100_000 });
    expect(got).toEqual(rows);
    // 0 alone; then 1000–4000 together; then 5000–8000 (6000 is short, 7000 and 8000 are past the end and dropped).
    expect(asked).toEqual([0, 1000, 2000, 3000, 4000, 5000, 6000, 7000, 8000]);
  });

  it("large: starts with a whole wave (no trip for page 0 alone), same rows in order", async () => {
    const asked: number[] = [];
    const rows = table(2500);
    const got = await selectAll(
      (from, to) => {
        asked.push(from);
        return Promise.resolve({ data: rows.slice(from, to + 1), error: null });
      },
      { large: true },
    );
    expect(got).toEqual(rows);
    expect(asked).toEqual([0, 1000, 2000, 3000]);
  });

  it("asks once for a read that fits in one page", async () => {
    let calls = 0;
    const one = (from: number, to: number) => {
      calls += 1;
      return Promise.resolve({ data: table(40).slice(from, to + 1), error: null });
    };
    expect(await selectAll(one)).toHaveLength(40);
    expect(calls).toBe(1);
  });

  it("still fails at the cap inside a wave, and parallel: 1 reads one page at a time", async () => {
    await expect(selectAll(source(table(10 * MAX_ROWS)), { cap: 3000, what: "facts" })).rejects.toThrow("More than 3000 facts");
    expect(await selectAll(source(table(2500)), { parallel: 1 })).toHaveLength(2500);
  });

  it("ignores an error on a page past the end of the read", async () => {
    const rows = table(1500);
    const flaky = (from: number, to: number) =>
      Promise.resolve(from >= 2000 ? { data: null, error: { message: "past the end" } } : { data: rows.slice(from, to + 1), error: null });
    expect(await selectAll(flaky)).toHaveLength(1500);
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
    // Two chunks of 150 (and one of 100), each paged: page 0 alone, then a wave of 4 (S-local-95) = 5 requests a chunk.
    expect(seen.filter((n) => n === 150)).toHaveLength(2 * 5);
  });

  it("fails on a chunk's error", async () => {
    await expect(selectIn(["a"], () => Promise.resolve({ data: null, error: { message: "boom" } }), { what: "facts" })).rejects.toThrow("Could not load facts: boom");
  });

  it("inChunks joins every chunk's rows", async () => {
    expect(await inChunks(["a", "b", "c"], async (c) => c.map((x) => x.toUpperCase()), { size: 2 })).toEqual(["A", "B", "C"]);
  });
});
