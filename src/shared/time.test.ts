import { describe, expect, it } from "vitest";
import { addDays, addMonths, isWithinMonths, monthKey } from "./time";

const d = (iso: string) => new Date(iso);

describe("addMonths", () => {
  it.each([
    ["simple", "2026-01-15T00:00:00Z", 1, "2026-02-15T00:00:00.000Z"],
    ["clamps to month end", "2026-01-31T00:00:00Z", 1, "2026-02-28T00:00:00.000Z"],
    ["leap year", "2028-01-31T00:00:00Z", 1, "2028-02-29T00:00:00.000Z"],
    ["backwards across a year", "2026-03-10T00:00:00Z", -12, "2025-03-10T00:00:00.000Z"],
  ])("%s", (_c, from, n, expected) => {
    expect(addMonths(d(from), n).toISOString()).toBe(expected);
  });
});

describe("isWithinMonths", () => {
  const now = d("2026-10-29T00:00:00Z");
  it.each([
    ["exactly 12 months ago is within", "2025-10-29T00:00:00Z", true],
    ["one day older than 12 months is not", "2025-10-28T00:00:00Z", false],
    ["recent is within", "2026-06-01T00:00:00Z", true],
  ])("%s", (_c, date, expected) => {
    expect(isWithinMonths(d(date), now, 12)).toBe(expected);
  });
});

describe("monthKey / addDays", () => {
  it("formats UTC month", () => expect(monthKey(d("2026-05-31T23:00:00Z"))).toBe("2026-05"));
  it("adds days", () => expect(addDays(d("2026-01-01T00:00:00Z"), 90).toISOString()).toBe("2026-04-01T00:00:00.000Z"));
});
