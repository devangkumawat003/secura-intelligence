import { describe, expect, it } from "vitest";
import { accountRank, addMonths, keepAccount, parseAccountFilter, cfsState, dateRange, daysUntil, editionOrdinals, monthTitle, monthGridWeeks, overlapsMonth, parseMonth, parseSegment, placeWeek, segmentKey } from "./v8";

describe("monthGridWeeks (weeks start Monday)", () => {
  it.each([
    // [year, month, weeks, first cell, last cell]
    [2026, 10, 5, "2026-09-28", "2026-11-01"], // 1 Oct 2026 is a Thursday
    [2026, 2, 5, "2026-01-26", "2026-03-01"], // 1 Feb 2026 is a Sunday
    [2026, 3, 6, "2026-02-23", "2026-04-05"], // 1 Mar 2026 is a Sunday, 31 days
    [2027, 2, 4, "2027-02-01", "2027-02-28"], // 1 Feb 2027 is a Monday, 28 days
  ])("%i-%i", (y, m, n, first, last) => {
    const w = monthGridWeeks(y, m);
    expect(w).toHaveLength(n);
    expect(w[0]?.[0]).toBe(first);
    expect(w[w.length - 1]?.[6]).toBe(last);
    for (const week of w) expect(week).toHaveLength(7);
  });
});

describe("placeWeek", () => {
  const week = ["2026-09-28", "2026-09-29", "2026-09-30", "2026-10-01", "2026-10-02", "2026-10-03", "2026-10-04"];
  it("spans, lanes and continuation", () => {
    const { placed, lanes } = placeWeek(week, [
      // soonest first, as the caller passes them
      { id: "d", start: "2026-09-20", end: "2026-09-28" }, // continues from the week before
      { id: "a", start: "2026-09-30", end: "2026-10-01" }, // Wed–Thu
      { id: "b", start: "2026-10-02", end: "2026-10-02" }, // Fri, fits lane 0
      { id: "c", start: "2026-10-02", end: "2026-10-02" }, // Fri again → lane 1
      { id: "e", start: "2026-10-04", end: "2026-10-09" }, // continues after
      { id: "x", start: "2026-10-10", end: "2026-10-10" }, // not in this week
    ]);
    expect(placed.find((p) => p.id === "a")).toMatchObject({ col: 3, span: 2, lane: 0 });
    expect(placed.find((p) => p.id === "b")).toMatchObject({ col: 5, span: 1, lane: 0 });
    expect(placed.find((p) => p.id === "c")).toMatchObject({ col: 5, span: 1, lane: 1 });
    expect(placed.find((p) => p.id === "d")).toMatchObject({ col: 1, span: 1, continuesBefore: true });
    expect(placed.find((p) => p.id === "e")).toMatchObject({ col: 7, span: 1, continuesAfter: true });
    expect(placed.find((p) => p.id === "x")).toBeUndefined();
    expect(lanes).toBe(2);
  });
});

describe("editionOrdinals", () => {
  it("numbers editions inside each series, oldest first, undated last", () => {
    const m = editionOrdinals([
      { id: "e26", seriesId: "s", startDate: "2026-09-16", year: 2026 },
      { id: "e24", seriesId: "s", startDate: null, year: 2024 },
      { id: "e25", seriesId: "s", startDate: "2025-09-17", year: 2025 },
      { id: "other", seriesId: "t", startDate: "2027-01-01", year: 2027 },
    ]);
    expect([m.get("e24"), m.get("e25"), m.get("e26"), m.get("other")]).toEqual([1, 2, 3, 1]);
  });
});

describe("cfsState", () => {
  it.each([
    ["2026-12-01", null, "open"],
    ["2026-11-18", null, "open"], // closing day itself is still open
    ["2026-06-05", "https://x.org/cfs", "closed"],
    [null, "https://x.org/cfs", "open_no_date"],
    [null, null, "not_found"],
  ] as const)("%s %s → %s", (deadline, url, want) => {
    expect(cfsState(deadline, url, "2026-11-18")).toBe(want);
  });
});

describe("small helpers", () => {
  it("overlapsMonth", () => {
    expect(overlapsMonth("2026-09-30", "2026-10-01", "2026-09-28", "2026-11-01")).toBe(true);
    expect(overlapsMonth("2026-11-02", null, "2026-09-28", "2026-11-01")).toBe(false);
  });
  it("daysUntil", () => {
    expect(daysUntil("2026-11-25", "2026-11-18")).toBe(7);
    expect(daysUntil("2026-11-17", "2026-11-18")).toBe(-1);
  });
  it("parseMonth / addMonths", () => {
    expect(parseMonth("2026-10", [2000, 1])).toEqual([2026, 10]);
    expect(parseMonth("2026-13", [2000, 1])).toEqual([2000, 1]);
    expect(addMonths(2026, 12, 1)).toEqual([2027, 1]);
    expect(addMonths(2026, 1, -1)).toEqual([2025, 12]);
  });
  it("parseSegment / segmentKey", () => {
    expect(parseSegment("dfr")).toBe("dfr");
    expect(parseSegment("x")).toBeNull();
    expect(segmentKey(["dfr", "ssp"])).toBe("both");
    expect(segmentKey(["ssp"])).toBe("ssp");
    expect(segmentKey([])).toBe("none");
  });
});

describe("dateRange / monthTitle", () => {
  it.each([
    ["2026-11-25", "2026-11-26", "25–26 Nov 2026"],
    ["2026-09-30", "2026-10-01", "30 Sep – 1 Oct 2026"],
    ["2026-12-30", "2027-01-02", "30 Dec 2026 – 2 Jan 2027"],
    ["2026-11-19", null, "19 Nov 2026"],
    ["2026-11-19", "2026-11-19", "19 Nov 2026"],
  ] as const)("%s %s", (a, b, want) => expect(dateRange(a, b)).toBe(want));
  it("monthTitle", () => expect(monthTitle("2026-11-25")).toBe("November 2026"));
});

describe("Accounts attending (S-local-62)", () => {
  const none = { tier: null, isCustomer: false, hasOpenDeal: false, isMql: false, hasChampion: false };
  it.each([
    [{ ...none, isCustomer: true, hasOpenDeal: true }, 0],
    [{ ...none, hasOpenDeal: true, isMql: true }, 1],
    [{ ...none, isMql: true }, 2],
    [{ ...none, hasChampion: true, tier: 1 }, 3],
    [{ ...none, tier: 2 }, 4],
    [{ ...none, tier: 3 }, 5],
    [none, 5],
  ] as const)("rank %#", (r, want) => expect(accountRank(r)).toBe(want));
  it.each([
    ["customers", "customers"],
    ["open_deals", "open_deals"],
    ["mqls", "mqls"],
    ["vip", "all"],
    [undefined, "all"],
  ] as const)("parse %s", (v, want) => expect(parseAccountFilter(v)).toBe(want));
  it.each([
    ["all", none, true],
    ["customers", { ...none, isCustomer: true }, true],
    ["customers", { ...none, hasOpenDeal: true }, false],
    ["open_deals", { ...none, hasOpenDeal: true }, true],
    ["mqls", { ...none, isMql: true }, true],
    ["mqls", { ...none, hasChampion: true }, false],
  ] as const)("keep %s %#", (f, r, want) => expect(keepAccount(f, r)).toBe(want));
});
