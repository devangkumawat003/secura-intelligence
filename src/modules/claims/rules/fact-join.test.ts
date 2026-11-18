import { describe, expect, it } from "vitest";
import {
  datedTwinMatches,
  datedTwinWindow,
  dockVendorKey,
  sameDockSite,
  sameDockVendor,
  sameFactValue,
  undatedJoinDecision,
  withinMonths,
} from "./fact-join";

describe("rule 9.4 v3: dock maker key", () => {
  it.each([
    ["DJI", "dji"],
    ["DJI Enterprise", "dji"],
    ["SZ DJI Technology Co., Ltd.", "dji"],
    [" citymesh", "citymesh"],
    ["Flock Safety", "flock safety"],
    ["Unknown", "unknown"],
    ["", ""],
    [null, ""],
    ["Mapture.ai", "mapture ai"],
  ] as const)("%s → %s", (v, key) => expect(dockVendorKey(v)).toBe(key));

  it.each([
    ["same vendor", { vendor: "DJI" }, { vendor: "DJI" }, true],
    ["DJI and DJI Enterprise are one maker", { vendor: "DJI Enterprise" }, { vendor: "DJI" }, true],
    ["case and spaces ignored", { vendor: " citymesh" }, { vendor: "Citymesh" }, true],
    ["DJI is not Unknown", { vendor: "DJI" }, { vendor: "Unknown" }, false],
    ["Citymesh is not DJI", { vendor: "Citymesh" }, { vendor: "DJI" }, false],
    ["no value on the row", null, { vendor: "DJI" }, false],
  ] as const)("sameDockVendor: %s", (_c, row, value, same) => expect(sameDockVendor(row, value)).toBe(same));

  it.each([
    ["both empty", {}, {}, true],
    ["empty site never joins a named site", { site: "Santarém" }, {}, false],
    ["named site never joins an empty site", {}, { site: "Santarém" }, false],
    ["same, accents and case folded", { site: "Santarém" }, { site: "santarem" }, true],
    ["different", { site: "Santarém" }, { site: "Lisboa" }, false],
  ])("sameDockSite: %s", (_c, a, b, want) => expect(sameDockSite(a, b)).toBe(want));
});

describe("rule 9.4 v3: the same fact value", () => {
  it.each([
    ["stage: the query matches the stage", "stage", {}, { summary: "x" }, true],
    ["dock: same maker, model, site", "dock_deployment", { vendor: "DJI", model: "Dock 3", site: "Gent" }, { vendor: "DJI Enterprise", model: "DJI Dock3", site: "gent" }, true],
    ["dock: model only on one side joins", "dock_deployment", { vendor: "DJI" }, { vendor: "DJI", model: "Dock 2" }, true],
    ["dock: other model stays apart", "dock_deployment", { vendor: "DJI", model: "Dock 2" }, { vendor: "DJI", model: "Dock 3" }, false],
    ["dock: other site stays apart", "dock_deployment", { vendor: "DJI", site: "Gent" }, { vendor: "DJI", site: "Brugge" }, false],
    ["dock: other count stays apart", "dock_deployment", { vendor: "DJI", count: 2 }, { vendor: "DJI", count: 5 }, false],
    ["tender: same reference", "tender", { title: "Drones", reference: "604372-2026" }, { title: "Drone purchase", reference: "604372-2026" }, true],
    ["tender: other reference", "tender", { title: "Drones", reference: "1-2026" }, { title: "Drones", reference: "2-2026" }, false],
    ["tender: same title, no references", "tender", { title: "Drónok beszerzése" }, { title: "dronok beszerzese" }, true],
    ["tender: any tender never joins the newest tender", "tender", { title: "Thermal cameras" }, { title: "Drones" }, false],
    ["grant: same programme", "grant", { programme: "ISF" }, { programme: "isf" }, true],
    ["grant: other programme", "grant", { programme: "ISF" }, { programme: "BMVI" }, false],
    ["role: same role title", "person_role", { roleTitle: "Head of Drone Unit", proofType: "quoted" }, { roleTitle: "head of drone unit", proofType: "named_in_case_study" }, true],
    ["role: any role never joins any role", "person_role", { roleTitle: "Head of Drone Unit" }, { roleTitle: "Chief of Police" }, false],
  ] as const)("%s", (_c, type, existing, value, want) => expect(sameFactValue(type, existing, value)).toBe(want));
});

describe("rule 9.4 v3: an undated proof joins only an undated, same and near fact", () => {
  const pilot = { eventDate: null, value: {}, proofDays: ["2021-03-02"] };
  it.each([
    ["2026 undated pilot vs a 2021 pilot stays separate", "2026-05-01", pilot, { join: false, why: "far_apart" }],
    ["same pilot seen 4 months later joins", "2021-07-02", pilot, { join: true }],
    ["any one proof page within 12 months is enough", "2026-05-01", { ...pilot, proofDays: ["2021-03-02", "2025-12-01"] }, { join: true }],
    ["a dated fact never takes an undated proof", "2021-03-03", { ...pilot, eventDate: "2021-03-01" }, { join: false, why: "dated" }],
    ["no proof page day on the fact", "2021-03-03", { ...pilot, proofDays: [] }, { join: false, why: "no_day" }],
    ["no day for the new page", null, pilot, { join: false, why: "no_day" }],
  ] as const)("%s", (_c, day, cand, want) => expect(undatedJoinDecision("stage", {}, day, cand)).toEqual(want));

  it("different values never join, whatever the dates", () => {
    expect(undatedJoinDecision("tender", { title: "Drones" }, "2026-01-01", { eventDate: null, value: { title: "Cameras" }, proofDays: ["2026-01-01"] })).toEqual({ join: false, why: "different" });
  });

  it("the window is a parameter", () => {
    expect(undatedJoinDecision("stage", {}, "2021-09-10", pilot, { undatedJoinMonths: 3 })).toEqual({ join: false, why: "far_apart" });
  });

  it.each([
    ["2026-01-31", "2027-01-31", 12, true],
    ["2026-01-31", "2027-02-01", 12, false],
    ["2027-02-01", "2026-01-31", 12, false],
  ] as const)("withinMonths(%s, %s, %i) = %s", (a, b, m, want) => expect(withinMonths(a, b, m)).toBe(want));
});

describe("owner decision 25 + rule 9.4 v3: dated twins combine only within a month", () => {
  it.each([
    ["2026-06-18", "day", { from: "2026-06-01", to: "2026-06-30" }],
    ["2026-02-01", "month", { from: "2026-02-01", to: "2026-02-28" }],
    ["2024-02-01", "month", { from: "2024-02-01", to: "2024-02-29" }],
    ["2026-01-01", "year", null],
  ] as const)("window for %s (%s)", (date, precision, want) => expect(datedTwinWindow(date, precision)).toEqual(want));

  it.each([
    ["stage stated to the month joins", "stage", {}, { value: {}, datePrecision: "month" }, true],
    ["a year-only fact never takes a proof", "stage", {}, { value: {}, datePrecision: "year" }, false],
    ["DJI vs DJI Enterprise combine", "dock_deployment", { vendor: "DJI" }, { value: { vendor: "DJI Enterprise" }, datePrecision: "day" }, true],
    ["empty site does not join a set site", "dock_deployment", { vendor: "DJI" }, { value: { vendor: "DJI", site: "Gent" }, datePrecision: "day" }, false],
    ["set site does not join an empty site", "dock_deployment", { vendor: "DJI", site: "Gent" }, { value: { vendor: "DJI" }, datePrecision: "day" }, false],
    ["empty site joins empty site", "dock_deployment", { vendor: "DJI" }, { value: { vendor: "DJI" }, datePrecision: "month" }, true],
    ["other model stays apart", "dock_deployment", { vendor: "DJI", model: "Dock 2" }, { value: { vendor: "DJI", model: "Dock 3" }, datePrecision: "day" }, false],
  ] as const)("%s", (_c, type, value, cand, want) => expect(datedTwinMatches(type, value, cand)).toBe(want));
});
