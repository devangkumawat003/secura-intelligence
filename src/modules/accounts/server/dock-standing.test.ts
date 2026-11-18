import { describe, expect, it } from "vitest";
import { dockStanding, dockVendors } from "./dock-standing";

describe("dockStanding (Owner decision 2: DJI Docks only)", () => {
  it.each([
    ["no dock claims", [], "none"],
    ["confirmed DJI", [{ vendor: "DJI", confidence: "verified" }], "dji_confirmed"],
    ["confirmed DJI Enterprise (first word)", [{ vendor: "DJI Enterprise", confidence: "verified" }], "dji_confirmed"],
    ["likely DJI only", [{ vendor: "DJI", confidence: "likely" }], "dji_unconfirmed"],
    ["confirmed DJI beats competitor", [
      { vendor: "Skydio", confidence: "verified" },
      { vendor: "dji", confidence: "verified" },
    ], "dji_confirmed"],
    ["competitor only", [{ vendor: "Skydio", confidence: "verified" }], "competitor"],
    ["Flock Safety counts as competitor", [{ vendor: "Flock Safety", confidence: "likely" }], "competitor"],
    ["other vendor", [{ vendor: "Percepto", confidence: "verified" }], "other_vendor"],
    ["vendor unknown is a dock, not DJI", [{ vendor: "Unknown", confidence: "verified" }], "other_vendor"],
    ["contradicted DJI is not evidence", [{ vendor: "DJI", confidence: "sources_disagree" }], "none"],
    ["missing vendor is not evidence", [{ vendor: null, confidence: "verified" }], "none"],
  ] as const)("%s", (_name, claims, kind) => {
    expect(dockStanding(claims).kind).toBe(kind);
  });

  it("names competitor vendors in the label", () => {
    expect(dockStanding([{ vendor: "Skydio X10", confidence: "verified" }]).label).toBe(
      "Competitor dock (Skydio) — prospect",
    );
  });

  it("says the vendor is unknown, and names a known vendor before it", () => {
    expect(dockStanding([{ vendor: "Unknown", confidence: "verified" }]).label).toBe("Dock · Vendor unknown");
    expect(dockStanding([{ vendor: "Unknown", confidence: "verified" }, { vendor: "Citymesh", confidence: "likely" }]).label).toBe(
      "Dock: Citymesh — not DJI",
    );
  });
});

describe("dockVendors (Dock vendor at a glance)", () => {
  it("lists each vendor once at its best confidence: DJI first, Unknown last, contradicted left out", () => {
    expect(
      dockVendors([
        { vendor: "Unknown", confidence: "likely" },
        { vendor: "Citymesh", confidence: "likely" },
        { vendor: "citymesh", confidence: "verified" },
        { vendor: "DJI", confidence: "single_weak_source" },
        { vendor: "Skydio", confidence: "sources_disagree" },
        { vendor: null, confidence: "verified" },
      ]),
    ).toEqual([
      { vendor: "DJI", confidence: "single_weak_source" },
      { vendor: "Citymesh", confidence: "verified" },
      { vendor: "Unknown", confidence: "likely" },
    ]);
  });

  it("no dock facts → empty", () => expect(dockVendors([])).toEqual([]));
});
