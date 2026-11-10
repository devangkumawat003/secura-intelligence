import { describe, expect, it } from "vitest";
import { countByWeek, lastWeeks, weekStart } from "./weeks";

describe("report weeks (PRD 15.2)", () => {
  it.each([
    ["2026-11-02T12:00:00Z", "2026-11-02"], // a Monday
    ["2026-11-08T23:59:00Z", "2026-11-02"], // the Sunday after
    ["2026-11-01T00:00:00Z", "2026-10-26"], // the Sunday before
  ])("week of %s starts %s", (iso, want) => {
    expect(weekStart(new Date(iso))).toBe(want);
  });

  it("the last weeks, newest first", () => {
    expect(lastWeeks(new Date("2026-11-04T00:00:00Z"), 3)).toEqual(["2026-11-02", "2026-10-26", "2026-10-19"]);
  });

  it("counts per week and ignores older ones and blanks", () => {
    const weeks = ["2026-11-02", "2026-10-26"];
    expect(countByWeek(["2026-11-03T10:00:00Z", "2026-11-02T00:00:00Z", "2026-10-30T09:00:00Z", "2026-01-01T00:00:00Z", null, "bad"], weeks)).toEqual({ "2026-11-02": 2, "2026-10-26": 1 });
  });
});
