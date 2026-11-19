import { describe, expect, it } from "vitest";
import { DEFAULT_INDEX_KINDS, SEARCH_KINDS, isSearchableClaim, isSearchableSuggestion, normalizeSearchKinds, toSearchKind, anyWordQuery } from "./vocab";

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

describe("toSearchKind / normalizeSearchKinds (19 Nov 2026: a bad kinds filter must never fail a Researcher turn)", () => {
  it.each([
    ["person", "person"],
    ["people", "person"],
    ["contact", "person"],
    ["Contacts", "person"],
    ["champion", "person"],
    ["page", "page"],
    ["pages", "page"],
    ["saved page", "page"],
    ["saved-pages", "page"],
    ["article", "page"],
    ["fact", "claim"],
    ["claims", "claim"],
    ["agency", "account"],
    ["organization", "account"],
    ["tenders", "tender"],
    ["waiver", "tender"],
    ["country facts", "country_fact"],
    ["Kundli", "kundli"],
    ["AI suggestion", "suggestion"],
    ["proposal", "suggestion"],
    ["event", "event"],
    ["conference", "event"],
  ] as const)("%s → %s", (word, kind) => {
    expect(toSearchKind(word)).toBe(kind);
  });

  it.each([["email"], ["linkedin"], ["crm"], [""], ["  "]])("%j means nothing we index", (word) => {
    expect(toSearchKind(word)).toBeNull();
  });

  it("every index kind maps to itself", () => {
    for (const k of SEARCH_KINDS) expect(toSearchKind(k)).toBe(k);
  });

  it.each([
    { words: ["person", "account", "page"], kinds: ["person", "account", "page"], dropped: [] },
    { words: ["person", "people", "contact"], kinds: ["person"], dropped: [] },
    { words: ["contact", "email", "fact"], kinds: ["person", "claim"], dropped: ["email"] },
    { words: ["crm", "linkedin"], kinds: [], dropped: ["crm", "linkedin"] },
    { words: [], kinds: [], dropped: [] },
  ])("$words → $kinds (dropped $dropped)", ({ words, kinds, dropped }) => {
    expect(normalizeSearchKinds(words)).toEqual({ kinds, dropped });
  });

  it("no filter given → no filter", () => {
    expect(normalizeSearchKinds(undefined)).toEqual({ kinds: [], dropped: [] });
  });
});

describe("anyWordQuery (19 Nov 2026: every-word keyword search found nothing for long questions)", () => {
  it.each([
    ["Gdańsk straż pożarna grupa dronowa", "gdańsk or straż or pożarna or grupa or dronowa"],
    ["fire service", "fire or service"],
    ['"DJI Dock 2" -mavic', "dji or dock or mavic"],
    ["Fire fire FIRE station", "fire or station"],
    ["drone or dock", "drone or dock"],
    ["a b drone x dock", "drone or dock"],
  ])("%j → %j", (query, expected) => {
    expect(anyWordQuery(query)).toBe(expected);
  });

  it.each([["drone"], ["a drone"], ["  "], ["or or"]])("%j has fewer than two words → null", (query) => {
    expect(anyWordQuery(query)).toBeNull();
  });
});
