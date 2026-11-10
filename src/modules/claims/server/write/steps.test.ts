import { describe, expect, it } from "vitest";
import { judgeQuote, sameDockVendor } from "./steps";

const PAGE = "The “Tagus Regional Guard” has been opera-\ntional with three docked drones since 18 June 2026.";

describe("judgeQuote: quote or nothing (FR-SIG-6, H8)", () => {
  it.each([
    ["exact words", PAGE, "three docked drones", true],
    ["straight quotes for curly, line-broken hyphen joined", PAGE, '"Tagus Regional Guard" has been operational', true],
    ["words not on the page", PAGE, "operating since 2024", false],
    ["a paraphrase", PAGE, "3 docked drones", false],
    ["empty quote", PAGE, "   ", false],
    ["snapshot unreadable → refused, never passed", null, "three docked drones", false],
  ] as const)("%s", (_c, page, quote, ok) => {
    const r = judgeQuote(page, quote);
    expect(r.ok).toBe(ok);
    if (!r.ok) expect(r.message.length).toBeGreaterThan(0);
  });

  it("explains an unreadable snapshot differently from missing words", () => {
    const unreadable = judgeQuote(null, "x");
    const missing = judgeQuote(PAGE, "not here");
    expect(!unreadable.ok && unreadable.message).toMatch(/could not be read/);
    expect(!missing.ok && missing.message).toMatch(/not on the saved page/);
  });
});

describe("sameDockVendor: a dock is the same fact only with the same vendor", () => {
  it.each([
    ["same vendor", { vendor: "DJI" }, { vendor: "DJI" }, true],
    ["case and spaces ignored", { vendor: " citymesh" }, { vendor: "Citymesh" }, true],
    ["DJI is not Unknown", { vendor: "DJI" }, { vendor: "Unknown" }, false],
    ["Citymesh is not DJI", { vendor: "Citymesh" }, { vendor: "DJI" }, false],
    ["no value on the row", null, { vendor: "DJI" }, false],
  ] as const)("%s", (_c, row, value, same) => expect(sameDockVendor(row, value)).toBe(same));
});
