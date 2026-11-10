import { describe, expect, it } from "vitest";
import { batchCountries, isCountryCode, planCountries, regionCountries } from "./geography";

describe("geography for discovery runs", () => {
  it("knows regions, case-insensitively, and returns null for a city or an unknown word", () => {
    expect(regionCountries("Europe")?.length).toBeGreaterThan(35);
    expect(regionCountries("nordics")).toEqual(["NO", "SE", "DK", "FI", "IS"]);
    expect(regionCountries("Hamburg")).toBeNull();
  });
  it("plans a country with its language, native keywords and register coverage", () => {
    expect(planCountries(["no", "NO", "RO", "MD", "xx", "US"])).toEqual([
      { country: "NO", name: "Norway", language: "no", nativeKeywords: true, tenderRegister: true },
      { country: "RO", name: "Romania", language: "ro", nativeKeywords: true, tenderRegister: true },
      // Moldova searches in Romanian (its country map, 6 Nov 2026).
      { country: "MD", name: "Moldova", language: "ro", nativeKeywords: true, tenderRegister: false },
      { country: "US", name: "United States", language: "en", nativeKeywords: true, tenderRegister: false },
    ]);
  });
  it("batches in order", () => {
    expect(batchCountries(["a", "b", "c", "d", "e"], 2)).toEqual([["a", "b"], ["c", "d"], ["e"]]);
  });
  it("isCountryCode", () => {
    expect(isCountryCode("DE")).toBe(true);
    expect(isCountryCode("de")).toBe(false);
    expect(isCountryCode("ZZ")).toBe(false);
  });
});
