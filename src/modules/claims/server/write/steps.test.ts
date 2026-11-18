import { describe, expect, it } from "vitest";
import { judgeQuote } from "./steps";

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

// The twin rules (rule 9.4) are tested in rules/fact-join.test.ts.

describe("judgeQuote: a form label is never proof (S-local-68)", () => {
  const TENDER = "Address for submission: https://tenders.example.org/1\nThe police seek a supplier of drone docking stations.";
  it.each([
    ["Address for submission…", "Address for submission: https://tenders.example.org/1", false],
    ["a normal tender sentence", "The police seek a supplier of drone docking stations.", true],
  ])("%s", (_, quote, ok) => {
    const r = judgeQuote(TENDER, quote);
    expect(r.ok).toBe(ok);
    if (!r.ok) expect(r.message).toContain("label from the notice form");
  });
  it("uses the given list (rule_version params)", () => {
    expect(judgeQuote(TENDER, "The police seek a supplier of drone docking stations.", ["^\\s*the police seek"]).ok).toBe(false);
  });
});
