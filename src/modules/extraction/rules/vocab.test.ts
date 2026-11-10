import { describe, expect, it } from "vitest";
import { AI_STEPS, parsePromptVersion, promptVersionLabel, REJECTION_REASONS } from "./vocab";

describe("FR-AIC-9 one prompt, one job: version labels", () => {
  it.each([
    ["names", 1, "names-v1"],
    ["claims", 1, "claims-v1"],
    ["copies", 2, "copies-v2"],
    ["kundali", 12, "kundali-v12"],
  ] as const)("%s v%i → %s", (step, version, label) => {
    expect(promptVersionLabel(step, version)).toBe(label);
    expect(parsePromptVersion(label)).toEqual({ step, version });
  });

  it.each([0, -1, 1.5, Number.NaN])("version %s → RangeError", (version) => {
    expect(() => promptVersionLabel("claims", version)).toThrow(RangeError);
  });

  it.each([
    ["unknown step", "scoring-v1"],
    ["no version", "claims"],
    ["version 0", "claims-v0"],
    ["leading zero", "claims-v01"],
    ["latest is never a version (FR-AIC-8)", "claims-latest"],
    ["upper case", "Claims-v1"],
    ["extra suffix", "claims-v1-beta"],
    ["empty", ""],
  ])("%s → null", (_c, label) => {
    expect(parsePromptVersion(label)).toBeNull();
  });

  it("every step round-trips", () => {
    for (const step of AI_STEPS) expect(parsePromptVersion(promptVersionLabel(step, 3))).toEqual({ step, version: 3 });
  });
});

describe("FR-SIG-8 rejection reason codes", () => {
  it("are the six PRD codes", () => {
    expect(REJECTION_REASONS).toEqual(["wrong_entity", "not_in_text", "overstated", "outdated", "irrelevant", "duplicate"]);
  });
});
