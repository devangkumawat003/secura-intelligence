import { describe, expect, it } from "vitest";
import { parseMentionContext, splitEventYear } from "./context";

describe("parseMentionContext", () => {
  it.each([
    [{ country: "pt", year: "2026", email: "a@b.pt" }, { country: "PT", year: 2026, email: "a@b.pt", domain: null, title: null }],
    [{ country: "Portugal", year: 1800 }, { country: null, year: null, email: null, domain: null, title: null }],
    [null, { country: null, year: null, email: null, domain: null, title: null }],
    [["x"], { country: null, year: null, email: null, domain: null, title: null }],
  ])("%j", (raw, expected) => {
    expect(parseMentionContext(raw)).toEqual(expected);
  });
});

describe("splitEventYear", () => {
  it.each([
    ["Iberian Emergency Tech Forum 2026", null, { name: "Iberian Emergency Tech Forum", year: 2026 }],
    ["Forum 2026", 2025, { name: "Forum", year: 2025 }],
    ["Drone Summit", null, { name: "Drone Summit", year: null }],
    ["2026", null, { name: "2026", year: 2026 }],
  ] as const)("%s", (text, ctx, expected) => {
    expect(splitEventYear(text, ctx)).toEqual(expected);
  });
});
