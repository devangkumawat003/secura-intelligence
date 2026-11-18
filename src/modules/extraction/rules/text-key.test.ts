import { describe, expect, it } from "vitest";
import { normalizeForKey, worthTranslating } from "./text-key";

describe("S-local-70 text key", () => {
  it.each([
    ["spaces and line breaks collapse", "  Dyrektor   Biura\nOchrony ", "Dyrektor Biura Ochrony"],
    ["NFKC folds compatibility forms", "ﬁre", "fire"],
    ["case and accents are kept", "Chef för Beredskapssektionen", "Chef för Beredskapssektionen"],
  ])("%s", (_, input, expected) => {
    expect(normalizeForKey(input)).toBe(expected);
  });

  it.each([
    ["a title", "Politidirektør", true],
    ["Cyrillic", "Градоначалник", true],
    ["a number", "2026", false],
    ["a web address", "https://politie.be/x", false],
    ["too short", "a", false],
  ])("worth translating: %s", (_, input, expected) => {
    expect(worthTranslating(input)).toBe(expected);
  });
});
