import { describe, expect, it } from "vitest";
import { EU_EEA_COUNTRIES, euEeaWord, isEuEea } from "./eu-eea";

describe("EU and EEA countries (NFR-5)", () => {
  it.each([
    ["BE", true],
    ["no", true],
    ["IS", true],
    ["DE", true],
    ["GB", false],
    ["CH", false],
    ["US", false],
    [null, false],
    ["", false],
  ] as const)("%s → %s", (cc, eu) => {
    expect(isEuEea(cc)).toBe(eu);
  });
  it("27 EU members plus 3 EEA", () => {
    expect(EU_EEA_COUNTRIES).toHaveLength(30);
  });
  it.each([["NO", "EEA"], ["BE", "EU"]] as const)("%s is in the %s", (cc, word) => {
    expect(euEeaWord(cc)).toBe(word);
  });
});
