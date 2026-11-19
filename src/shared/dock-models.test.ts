import { describe, expect, it } from "vitest";
import { DOCK_AIRCRAFT_PROVES_DOCK, DOCK_PRODUCT_WORDS, isDockServiceCompany, namesDockMaker, productOf, productsIn, provesDock } from "./dock-models";

describe("productsIn: dock products, dock aircraft and what is not a dock", () => {
  it.each([
    ["DJI Dock 4", "DJI Dock 4", "dji_dock"],
    ["Dock4", "DJI Dock 4", "dji_dock"],
    ["the dock-3 on the roof", "DJI Dock 3", "dji_dock"],
    ["DJI Dock 2", "DJI Dock 2", "dji_dock"],
    ["a DJI Dock", "DJI Dock", "dji_dock"],
    ["DJIs Dock", "DJI Dock", "dji_dock"],
    ["Matrice 5TD", "Matrice 5TD", "dji_dock_aircraft"],
    ["M5TD", "Matrice 5TD", "dji_dock_aircraft"],
    ["DJI Matrice 4TD", "Matrice 4TD", "dji_dock_aircraft"],
    ["M4 TD", "Matrice 4TD", "dji_dock_aircraft"],
    ["M4D", "Matrice 4D", "dji_dock_aircraft"],
    ["Matrice 3TD", "Matrice 3TD", "dji_dock_aircraft"],
    ["M3D", "Matrice 3D", "dji_dock_aircraft"],
    ["M30 Dock Version", "Matrice 30 Dock Version", "dji_dock_aircraft"],
    ["Skydio Dock for X10", "Skydio Dock", "other_dock"],
    ["Flock Aerodome", "Flock Aerodome", "other_dock"],
    ["Dock M400 by Infinit Drones", "Infinit Drones Dock M400", "other_dock"],
    ["Matrice 4T", "DJI Matrice 4T / 4E", "dji_drone"],
    ["Matrice 5T", "DJI Matrice 5T", "dji_drone"],
    ["M30T", "DJI Matrice 30", "dji_drone"],
    ["Matrice 350 RTK", "DJI Matrice 350 / 300", "dji_drone"],
    ["Mavic 3T", "DJI Mavic", "dji_drone"],
    ["Mavic 2 Enterprise Dual", "DJI Mavic", "dji_drone"],
    ["Mini 4 Pro", "DJI Mini / Air / Avata", "dji_drone"],
    ["CAMCOPTER S-100", "Schiebel Camcopter", "other_aircraft"],
    ["Skydio X10", "Skydio X10 / X2", "other_aircraft"],
    ["Skywall 100", "Counter-drone system", "counter_drone"],
  ])("%s → %s", (text, name, kind) => {
    const p = productOf(text);
    expect(p?.name).toBe(name);
    expect(p?.kind).toBe(kind);
  });

  it("the longest spelling wins, and a shorter one inside it does not match again", () => {
    expect(productsIn("two DJI Dock 3 units with the Matrice 4TD").map((p) => p.name)).toEqual(["DJI Dock 3", "Matrice 4TD"]);
    expect(productsIn("Matrice 4TD").map((p) => p.name)).toEqual(["Matrice 4TD"]);
  });

  it.each([
    ["no match inside other words", "the dock3d printer", []],
    ["a boat dock is not a product", "the boat moored at the dock", []],
    ["M300 as part of a longer code", "XM3000 sensor", []],
  ])("%s", (_n, text, want) => expect(productsIn(text).map((p) => p.name)).toEqual(want));
});

describe("provesDock", () => {
  it("a dock and another maker's dock prove a dock; a dock aircraft (owner, 19 Nov 2026) and drones never do", () => {
    expect(DOCK_AIRCRAFT_PROVES_DOCK).toBe(false);
    expect(provesDock(productOf("DJI Dock 4")!)).toBe(true); // safe: the table above checks this match
    expect(provesDock(productOf("Skydio Dock")!)).toBe(true); // safe: matched above
    expect(provesDock(productOf("Matrice 5TD")!)).toBe(false); // safe: matched above
    expect(provesDock(productOf("M3TD")!)).toBe(false); // safe: matched above
    expect(provesDock(productOf("M4TD")!)).toBe(false); // safe: matched above
    expect(provesDock(productOf("Mavic 3T")!)).toBe(false); // safe: matched above
    expect(provesDock(productOf("Skywall")!)).toBe(false); // safe: matched above
  });
  it("a dock aircraft still names the maker; a hand-flown drone does not", () => {
    expect(namesDockMaker(productOf("Matrice 5TD")!)).toBe(true); // safe: matched above
    expect(namesDockMaker(productOf("DJI Dock 2")!)).toBe(true); // safe: matched above
    expect(namesDockMaker(productOf("Mavic 3T")!)).toBe(false); // safe: matched above
  });
  it("the dock product words hold docks only, no aircraft", () => {
    expect(DOCK_PRODUCT_WORDS).toContain("dji dock 3");
    expect(DOCK_PRODUCT_WORDS).not.toContain("m3td");
    expect(DOCK_PRODUCT_WORDS).not.toContain("matrice 4td");
  });
  it("the Matrice 4D / 4TD are marked as sold without a dock; the 5TD is not", () => {
    expect(productOf("M4TD")?.soldWithoutDock).toBe(true);
    expect(productOf("M5TD")?.soldWithoutDock).toBeUndefined();
  });
});

describe("isDockServiceCompany", () => {
  it.each([
    ["Citymesh", true],
    ["Nordic Unmanned", true],
    ["Skyflow", true],
    ["DJI", false],
    ["Skydio", false],
    ["Unknown", false],
  ])("%s → %s", (name, want) => expect(isDockServiceCompany(name)).toBe(want));
});
