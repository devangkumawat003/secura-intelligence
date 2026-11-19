import { describe, expect, it } from "vitest";
import { matchWords, summaryWords } from "./vocab";

describe("import words", () => {
  it.each([
    [{ added: 280, linked: 20, skipped: 3 }, "Added 280 agencies, matched 20 existing, skipped 3."],
    [{ added: 1, linked: 0, skipped: 0 }, "Added 1 agency."],
    [{ added: 0, linked: 2, skipped: 0, toReview: 1 }, "Matched 2 existing, 1 now needs a decision."],
    [{ added: 0, linked: 0, skipped: 0 }, "Nothing was changed."],
  ])("summary %j", (input, expected) => expect(summaryWords(input)).toBe(expected));

  it.each([
    ["domain", 1, "same website"],
    ["name", 1, "same name"],
    ["similar", 0.916, "strong match"],
    [null, 0.45, "possible match"],
    [null, null, ""],
  ] as const)("match %s %s", (kind, score, expected) => expect(matchWords(kind, score)).toBe(expected));
});
