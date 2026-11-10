import { describe, expect, it } from "vitest";
import { dockStanding, dockVendors } from "./dock-standing";

describe("dockStanding (Owner decision 2: DJI Docks only)", () => {
  it.each([
    ["no dock claims", [], "none"],
    ["confirmed DJI", [{ vendor: "DJI", confidence: "confirmed" }], "dji_confirmed"],
    ["confirmed DJI Enterprise (first word)", [{ vendor: "DJI Enterprise", confidence: "confirmed" }], "dji_confirmed"],
    ["likely DJI only", [{ vendor: "DJI", confidence: "likely" }], "dji_unconfirmed"],
    ["confirmed DJI beats competitor", [
      { vendor: "Skydio", confidence: "confirmed" },
      { vendor: "dji", confidence: "confirmed" },
    ], "dji_confirmed"],
    ["competitor only", [{ vendor: "Skydio", confidence: "confirmed" }], "competitor"],
    ["Flock Safety counts as competitor", [{ vendor: "Flock Safety", confidence: "likely" }], "competitor"],
    ["other vendor", [{ vendor: "Percepto", confidence: "confirmed" }], "other_vendor"],
    ["vendor unknown is a dock, not DJI", [{ vendor: "Unknown", confidence: "confirmed" }], "other_vendor"],
    ["contradicted DJI is not evidence", [{ vendor: "DJI", confidence: "contradicted" }], "none"],
    ["missing vendor is not evidence", [{ vendor: null, confidence: "confirmed" }], "none"],
  ] as const)("%s", (_name, claims, kind) => {
    expect(dockStanding(claims).kind).toBe(kind);
  });

  it("names competitor vendors in the label", () => {
    expect(dockStanding([{ vendor: "Skydio X10", confidence: "confirmed" }]).label).toBe(
      "Competitor dock (Skydio) — prospect",
    );
  });

  it("says the vendor is unknown, and names a known vendor before it", () => {
    expect(dockStanding([{ vendor: "Unknown", confidence: "confirmed" }]).label).toBe("Dock · Vendor unknown");
    expect(dockStanding([{ vendor: "Unknown", confidence: "confirmed" }, { vendor: "Citymesh", confidence: "likely" }]).label).toBe(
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
        { vendor: "citymesh", confidence: "confirmed" },
        { vendor: "DJI", confidence: "unverified" },
        { vendor: "Skydio", confidence: "contradicted" },
        { vendor: null, confidence: "confirmed" },
      ]),
    ).toEqual([
      { vendor: "DJI", confidence: "unverified" },
      { vendor: "Citymesh", confidence: "confirmed" },
      { vendor: "Unknown", confidence: "likely" },
    ]);
  });

  it("no dock facts → empty", () => expect(dockVendors([])).toEqual([]));
});
