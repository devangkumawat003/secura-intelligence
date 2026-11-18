import { describe, expect, it } from "vitest";
import { DEFAULT_INDEX_KINDS, SEARCH_KINDS } from "./vocab";

describe("DEFAULT_INDEX_KINDS (owner, 18 Nov 2026: saved pages fill the database)", () => {
  it("covers every kind except saved pages", () => {
    expect(DEFAULT_INDEX_KINDS).not.toContain("page");
    expect([...DEFAULT_INDEX_KINDS, "page"].sort()).toEqual([...SEARCH_KINDS].sort());
  });
});
