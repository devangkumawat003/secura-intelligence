import { describe, expect, it } from "vitest";
import { editionDate, editionTitle, membershipPeriod, placeAndDate } from "./format";

describe("editionDate", () => {
  it.each([
    ["2026-05-14", "day", null, "14 May 2026"],
    ["2026-05-14", "month", null, "May 2026"],
    [null, null, 2026, "2026"],
    [null, null, null, null],
  ] as const)("%s / %s / %s → %s", (start, precision, year, expected) => {
    expect(editionDate(start, precision, year)).toBe(expected);
  });
});

describe("editionTitle", () => {
  it("adds the label to the series name", () => expect(editionTitle("Commercial UAV Expo", "2026")).toBe("Commercial UAV Expo 2026"));
  it("does not repeat the series name", () =>
    expect(editionTitle("Commercial UAV Expo", "Commercial UAV Expo Europe 2026")).toBe("Commercial UAV Expo Europe 2026"));
  it("falls back to the series name", () => expect(editionTitle("Xponential", " ")).toBe("Xponential"));
});

describe("placeAndDate", () => {
  it("joins the known parts", () => expect(placeAndDate("Lisbon", "May 2026")).toBe("Lisbon · May 2026"));
  it("is null when nothing is known", () => expect(placeAndDate(null, null)).toBeNull());
});

describe("membershipPeriod", () => {
  it.each([
    ["2021-03-01", null, "Since Mar 2021"],
    ["2021-03-01", "2024-06-01", "Mar 2021 – Jun 2024"],
    [null, "2024-06-01", "Until Jun 2024"],
    [null, null, null],
  ] as const)("%s / %s → %s", (since, until, expected) => {
    expect(membershipPeriod(since, until)).toBe(expected);
  });
});
