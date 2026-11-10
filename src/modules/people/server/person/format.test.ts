import { describe, expect, it } from "vitest";
import { countryName, formatDate, jobCheck, jobCheckWarning, jobPeriod, sortJobs } from "./format";

describe("formatDate", () => {
  it.each([
    ["2026-05-14", "day", "14 May 2026"],
    ["2026-05-14", "month", "May 2026"],
    ["2026-05-14", "year", "2026"],
    [null, "day", null],
    ["not a date", "day", null],
  ] as const)("%s at %s → %s", (value, precision, expected) => {
    expect(formatDate(value, precision)).toBe(expected);
  });
});

describe("countryName", () => {
  it("names a country code", () => expect(countryName("PT")).toBe("Portugal"));
  it("returns null for no code", () => expect(countryName(null)).toBeNull());
});

describe("jobCheck (still in this job, 12 months)", () => {
  const now = new Date("2026-10-30T12:00:00Z");
  it.each([
    [null, "never"],
    ["2026-10-01T00:00:00Z", "fresh"],
    ["2025-10-30T12:00:00Z", "fresh"],
    ["2025-10-29T00:00:00Z", "old"],
  ] as const)("%s → %s", (value, expected) => {
    expect(jobCheck(value, now)).toBe(expected);
  });

  it("warns in plain words only when needed", () => {
    expect(jobCheckWarning("fresh")).toBeNull();
    expect(jobCheckWarning("never")).toMatch(/Nobody has checked/);
    expect(jobCheckWarning("old")).toMatch(/more than 12 months/);
  });
});

describe("jobPeriod", () => {
  it.each([
    ["2021-03-01", null, "Mar 2021 – now"],
    ["2021-03-01", "2024-06-30", "Mar 2021 – Jun 2024"],
    [null, "2024-06-30", "Until Jun 2024"],
    [null, null, "Dates not known"],
  ] as const)("%s / %s → %s", (s, e, expected) => {
    expect(jobPeriod(s, e)).toBe(expected);
  });
});

describe("sortJobs", () => {
  it("puts current jobs first, newest first, then ended jobs by end date", () => {
    const jobs = [
      { id: "old-ended", startDate: "2010-01-01", endDate: "2015-01-01" },
      { id: "current-old", startDate: "2018-01-01", endDate: null },
      { id: "recent-ended", startDate: "2015-01-01", endDate: "2020-01-01" },
      { id: "current-new", startDate: "2024-01-01", endDate: null },
    ];
    expect(sortJobs(jobs).map((j) => j.id)).toEqual(["current-new", "current-old", "recent-ended", "old-ended"]);
  });
});
