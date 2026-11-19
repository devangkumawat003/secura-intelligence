import { describe, expect, it } from "vitest";
import { DEFAULT_INDEX_KINDS, SEARCH_KINDS, isSearchableClaim, isSearchableSuggestion } from "./vocab";

describe("DEFAULT_INDEX_KINDS (owner, 18 Nov 2026: saved pages fill the database)", () => {
  it("covers every kind except saved pages", () => {
    expect(DEFAULT_INDEX_KINDS).not.toContain("page");
    expect([...DEFAULT_INDEX_KINDS, "page"].sort()).toEqual([...SEARCH_KINDS].sort());
  });
});

describe("which rows stay searchable (remediation plan Phase 7)", () => {
  it.each([
    ["new", true],
    ["reviewed", true],
    ["archived", false],
  ])("a fact with status %s → %s", (status, want) => {
    expect(isSearchableClaim(status)).toBe(want);
  });
  it.each([
    ["proposed", true],
    ["accepted", false],
    ["edited", false],
    ["rejected", false],
    ["undone", false],
  ])("a suggestion with status %s → %s", (status, want) => {
    expect(isSearchableSuggestion(status)).toBe(want);
  });
});
