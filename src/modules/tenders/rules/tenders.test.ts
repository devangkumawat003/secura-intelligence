import { describe, expect, it } from "vitest";
import { findDockWords, isDjiDock } from "./dock-words";
import { tenderInsights, type InsightRow } from "./insights";
import { BOARD_COLUMNS, dayDiff, daysLeft, laneOf, sortForColumn } from "./lane";
import { TENDER_LANES } from "./vocab";

const NOW = new Date("2026-11-01T10:00:00Z");

describe("tender lanes (owner decision 13, ported from Dock Radar laneOf)", () => {
  it.each([
    ["awarded stays awarded whatever the deadline", "awarded", "2026-10-01", "awarded"],
    ["cancelled", "cancelled", null, "cancelled"],
    ["early notice", "early", "2026-12-30", "early"],
    ["open with no deadline", "open", null, "open"],
    ["open, deadline in 30 days", "open", "2026-12-01", "open"],
    ["open, deadline in 14 days is closing soon", "open", "2026-11-15", "closing_soon"],
    ["open, deadline today is closing soon", "open", "2026-11-01T23:00:00+01:00", "closing_soon"],
    ["open, deadline passed with no award seen", "open", "2026-10-31", "closed"],
    ["unknown lifecycle (a correction) is treated as open", null, "2026-11-05", "closing_soon"],
    ["register says closed", "closed", "2026-12-30", "closed"],
  ] as const)("%s", (_name, lifecycle, deadlineAt, lane) => {
    expect(laneOf({ lifecycle, deadlineAt }, NOW)).toBe(lane);
  });
  it("compares calendar days in UTC", () => {
    expect(dayDiff("2026-11-02", NOW)).toBe(1);
    expect(dayDiff("not a date", NOW)).toBeNaN();
  });
  it("days left only for open tenders", () => {
    expect(daysLeft({ lifecycle: "open", deadlineAt: "2026-11-11" }, NOW)).toBe(10);
    expect(daysLeft({ lifecycle: "awarded", deadlineAt: "2026-11-11" }, NOW)).toBeNull();
    expect(daysLeft({ lifecycle: "open", deadlineAt: null }, NOW)).toBeNull();
  });
});

describe("dock words: a maker only with the words that name it", () => {
  it.each([
    ["DJI Dock 3 is named", "Supply of 4 DJI Dock 3 stations for the police.", ["DJI"]],
    ["DJI Matrice 4D counts as a DJI dock drone", "Delivery of Matrice 4D drones with docks.", ["DJI"]],
    ["a DJI drone without a dock is not a dock", "Purchase of DJI Matrice 30T drones.", []],
    ["Skydio Dock", "Skydio Dock for X10 at three sites", ["Skydio"]],
    ["Flock Aerodome", "Flock Aerodome drone as first responder", ["Flock Safety"]],
    ["a dock with no maker named", "Drone-in-a-box solution for perimeter security", ["Dock (maker not named)"]],
    ["Norwegian dock word", "Anskaffelse av dronestasjoner til politiet", ["Dock (maker not named)"]],
    ["a named maker drops the generic dock line", "DJI Dock 2 docking station", ["DJI"]],
    ["axon the nerve is not Axon", "axon regeneration research", []],
  ] as const)("%s", (_name, text, vendors) => {
    expect(findDockWords(text).map((d) => d.vendor)).toEqual(vendors);
  });
  it("keeps the notice's own words around the maker, within the line", () => {
    const d = findDockWords("Lot 1\nThe supplier shall deliver DJI Dock 3 units and training.\nLot 2");
    expect(d[0]?.words).toBe("The supplier shall deliver DJI Dock 3 units and training.");
    expect(isDjiDock(d)).toBe(true);
  });
});

const row = (over: Partial<InsightRow>): InsightRow => ({
  id: "x",
  lifecycle: "open",
  deadlineAt: null,
  buyerName: "Politiet",
  accountId: "a1",
  country: "NO",
  bidStage: null,
  supplierNames: [],
  dockWords: [],
  awardedOn: null,
  publishedOn: "2026-10-01",
  firstSeenAt: "2026-10-01T00:00:00Z",
  ...over,
});

describe("tender insights", () => {
  it("counts lanes, decisions needed, new buyers and new this week", () => {
    const i = tenderInsights(
      [
        row({ id: "1", deadlineAt: "2026-11-10" }),
        row({ id: "2", deadlineAt: "2026-12-30", bidStage: "undecided" }),
        row({ id: "3", deadlineAt: "2026-12-30", bidStage: "preparing" }),
        row({ id: "4", lifecycle: "early", accountId: null, buyerName: "Brannvesen Sør" }),
        row({ id: "5", lifecycle: "early", accountId: null, buyerName: "brannvesen sør" }),
        row({ id: "6", lifecycle: "open", deadlineAt: "2026-10-01", firstSeenAt: "2026-10-30T00:00:00Z" }),
      ],
      NOW,
    );
    expect(i.byLane).toMatchObject({ closing_soon: 1, open: 2, early: 2, closed: 1 });
    expect(i.needsDecision).toBe(2);
    expect(i.newBuyers).toBe(1);
    expect(i.newThisWeek).toBe(1);
  });
  it("wins by supplier over the last 12 months, with the docks the notices name", () => {
    const i = tenderInsights(
      [
        row({ id: "1", lifecycle: "awarded", awardedOn: "2026-06-01", supplierNames: ["Nordic Unmanned AS"], dockWords: [{ vendor: "DJI", words: "DJI Dock 2" }] }),
        row({ id: "2", lifecycle: "awarded", awardedOn: "2026-09-01", supplierNames: ["Nordic Unmanned AS", "nordic unmanned as"], country: "SE" }),
        row({ id: "3", lifecycle: "awarded", awardedOn: "2026-09-01", supplierNames: ["Skyfront"] }),
        row({ id: "4", lifecycle: "awarded", awardedOn: "2025-01-01", supplierNames: ["Old Win Ltd"] }),
      ],
      NOW,
    );
    expect(i.suppliers).toEqual([
      { supplier: "Nordic Unmanned AS", wins: 2, countries: ["NO", "SE"], dockVendors: ["DJI"] },
      { supplier: "Skyfront", wins: 1, countries: ["NO"], dockVendors: [] },
    ]);
    expect(i.docksNamed).toEqual({ DJI: 1 });
  });
});

describe("tender board columns and order inside a column", () => {
  const r = (id: string, over: Partial<{ deadlineAt: string | null; publishedOn: string | null; awardedOn: string | null; firstSeenAt: string }>) => ({
    id,
    lane: "open" as const,
    deadlineAt: null,
    publishedOn: null,
    awardedOn: null,
    firstSeenAt: "2026-10-01T00:00:00Z",
    ...over,
  });
  it("shows every status once, Planning first and Cancelled last", () => {
    expect([...BOARD_COLUMNS].sort()).toEqual([...TENDER_LANES].sort());
    expect(BOARD_COLUMNS[0]).toBe("early");
    expect(BOARD_COLUMNS[1]).toBe("closing_soon");
    expect(BOARD_COLUMNS.at(-1)).toBe("cancelled");
  });
  it("Open and Act now: soonest closing date first, none stated last", () => {
    const rows = [r("none", {}), r("late", { deadlineAt: "2026-12-20" }), r("soon", { deadlineAt: "2026-11-05" })];
    expect(sortForColumn("open", rows).map((x) => x.id)).toEqual(["soon", "late", "none"]);
    expect(sortForColumn("closing_soon", rows).map((x) => x.id)).toEqual(["soon", "late", "none"]);
  });
  it("Awarded: newest award first", () => {
    const rows = [r("old", { awardedOn: "2025-05-01" }), r("new", { awardedOn: "2026-09-01" }), r("pub", { publishedOn: "2026-06-01" })];
    expect(sortForColumn("awarded", rows).map((x) => x.id)).toEqual(["new", "pub", "old"]);
  });
  it("Planning, Closed, Cancelled: newest published first; the input is not changed", () => {
    const rows = [r("a", { publishedOn: "2026-01-01" }), r("b", { publishedOn: "2026-08-01" })];
    expect(sortForColumn("early", rows).map((x) => x.id)).toEqual(["b", "a"]);
    expect(rows.map((x) => x.id)).toEqual(["a", "b"]);
  });
});
