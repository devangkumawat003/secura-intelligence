import { describe, expect, it } from "vitest";
import { takeCall } from "./rate-limit";

describe("takeCall", () => {
  it("allows calls under the limit and records them", () => {
    expect(takeCall([1000, 2000], 3000, 3)).toEqual({ allowed: true, kept: [1000, 2000, 3000] });
  });
  it("refuses at the limit", () => {
    expect(takeCall([1000, 2000, 3000], 4000, 3)).toEqual({ allowed: false, kept: [1000, 2000, 3000] });
  });
  it("forgets calls older than the window", () => {
    expect(takeCall([0, 1000, 2000], 61_500, 3)).toEqual({ allowed: true, kept: [2000, 61_500] });
  });
});
