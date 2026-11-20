import { describe, expect, it } from "vitest";
import { isTrackedAccountKind, TRACKED_ACCOUNT_KINDS } from "./tracked-kinds";

describe("S-local-102 tracked account kinds", () => {
  it.each([
    ["agency", true],
    ["parent_body", true],
    ["enterprise", true],
    ["vendor", false],
    ["si", false],
    ["dsp", false],
    ["other", false],
    [null, false],
  ] as const)("%s → %s", (kind, want) => {
    expect(isTrackedAccountKind(kind)).toBe(want);
  });
  it("matches the kinds set_dfr_profile accepts", () => {
    expect([...TRACKED_ACCOUNT_KINDS]).toEqual(["agency", "parent_body", "enterprise"]);
  });
});
