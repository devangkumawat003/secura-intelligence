import { describe, expect, it } from "vitest";
import { cleanFilters, viewHref } from "./saved-view";

describe("saved views (S-local-37)", () => {
  it.each([
    ["drops page and empty values", { country: "NO", page: "3", q: "" }, { country: "NO" }],
    ["takes the first of repeated params and trims", { stage: [" deployed ", "pilot"] }, { stage: "deployed" }],
    ["ignores non-strings", { a: undefined, b: 3 }, {}],
  ] as const)("%s", (_n, raw, want) => {
    expect(cleanFilters(raw as Record<string, unknown>)).toEqual(want);
  });
  it("builds a stable link", () => {
    expect(viewHref("/accounts", { stage: "deployed", country: "NO" })).toBe("/accounts?country=NO&stage=deployed");
    expect(viewHref("/accounts", {})).toBe("/accounts");
  });
});
