import { describe, expect, it } from "vitest";
import { internalSourceAddress, isInternalSourceAddress, mentionContext } from "./capture";

describe("non-web sources (S-local-11)", () => {
  it.each([
    ["pasted_text", "a".repeat(64), `secura://pasted_text/${"a".repeat(64)}`],
    ["team_note", "b".repeat(64), `secura://team_note/${"b".repeat(64)}`],
    ["file", "c".repeat(64), `secura://file/${"c".repeat(64)}`],
  ] as const)("%s gets an internal address", (kind, hash, expected) => {
    expect(internalSourceAddress(kind, hash)).toBe(expected);
    expect(isInternalSourceAddress(expected)).toBe(true);
  });

  it("a web address is not internal", () => {
    expect(isInternalSourceAddress("https://expo.example/speakers")).toBe(false);
  });

  it("mention context takes up to 30 characters either side", () => {
    const text = "Speakers at the Commercial UAV Expo 2026 include Maria Costa";
    const start = text.indexOf("Commercial");
    const end = start + "Commercial UAV Expo 2026".length;
    expect(mentionContext(text, start, end)).toEqual({ prefix: "Speakers at the ", suffix: " include Maria Costa" });
  });
});
