import { describe, expect, it } from "vitest";
import { dockModelOf, dockSummary, docksText, isNamedSite, type DockFactInput } from "./dock-summary";

const f = (value: Record<string, unknown>, confidence: DockFactInput["confidence"] = "verified", knownDate: string | null = null): DockFactInput => ({ value, confidence, knownDate });

describe("dockModelOf: canonical model names (values as stored on dev, 23 Nov 2026)", () => {
  it.each([
    ["DJI", "DJI Dock 3", "DJI Dock 3"],
    ["DJI", "DOCK4", "DJI Dock 4"],
    ["DJI", "DJI Dock1 med en DJI M30T Dock Version", "DJI Dock"],
    ["DJI", "Matrice 3TD", "DJI Dock 2"],
    ["DJI", null, "DJI Dock"],
    ["Skydio", "X10 Dock", "Skydio Dock"],
    ["DBOX", null, "DBOX"],
    ["Unknown", null, null],
    ["Citymesh", null, null],
  ])("%s / %s → %s", (vendor, model, out) => expect(dockModelOf(vendor, model)).toBe(out));
});

describe("isNamedSite", () => {
  it.each([
    ["Manchester", true],
    ["Selhurst DFR", true],
    ["the capital", false],
    ["selected police buildings", false],
    ["sull'intera regione", false],
    ["", false],
  ])("%s → %s", (site, named) => expect(isNamedSite(site)).toBe(named));
  it("the agency's own name is no site", () => expect(isNamedSite("Calabria", { agencyNames: ["Calabria Region"] })).toBe(false));
});

describe("dockSummary: the Docks count (Dock Radar's minimum rule)", () => {
  it("no facts → no docks", () => expect(dockSummary([])).toMatchObject({ docks: null, atLeast: false, sites: [] }));

  it("British Transport Police: 2 at Manchester, 2 sites with no count, a model with no site → 4+", () => {
    const s = dockSummary([
      f({ vendor: "Unknown", site: "Manchester", count: 2 }, "verified", "2026-08-24"),
      f({ vendor: "Unknown", site: "Leeds" }, "verified", "2025-04-01"),
      f({ vendor: "Unknown", site: "Selhurst DFR" }, "verified", "2026-07-26"),
      f({ vendor: "DJI", model: "DJI Dock 3" }, "verified", "2026-07-26"),
      f({ vendor: "Unknown", site: "Leeds" }, "single_weak_source"),
    ]);
    expect(s).toMatchObject({ docks: 4, atLeast: true, models: ["DJI Dock 3"], disputed: false, newestDate: "2026-08-24" });
    expect(s.sites.map((x) => [x.name, x.docks, x.atLeast])).toEqual([
      ["Manchester", 2, false],
      ["Leeds", 1, true],
      ["Selhurst DFR", 1, true],
    ]);
    expect(docksText(s)).toBe("4+");
  });

  it("two articles about the same site are one site: the larger count wins, not the sum", () => {
    const s = dockSummary([f({ vendor: "DJI", model: "Dock 2", site: "Halle", count: 4 }), f({ vendor: "DJI", site: "Halle", count: 3 })]);
    expect(s).toMatchObject({ docks: 4, atLeast: false });
    expect(s.sites).toHaveLength(1);
  });

  it("spellings of one place join (rule 9.4 v4)", () => {
    const s = dockSummary([f({ vendor: "DJI", site: "Den Helder" }), f({ vendor: "DJI", site: "de Kooy Sluis in Den Helder" })]);
    expect(s.sites.map((x) => x.name)).toEqual(["Den Helder"]);
    expect(docksText(s)).toBe("1+");
  });

  it("vague site words count at account level", () => {
    const s = dockSummary([f({ vendor: "Unknown", site: "the capital" }), f({ vendor: "Unknown", site: "Sandvika" })]);
    expect(s.sites.map((x) => x.name)).toEqual(["Sandvika"]);
    expect(docksText(s)).toBe("1+");
  });

  it("a fact with no site but a larger count wins over the sites' sum", () => {
    const s = dockSummary([f({ vendor: "DJI", model: "DJI Dock 3", count: 12 }), f({ vendor: "DJI", site: "Leeds", count: 2 })]);
    expect(s).toMatchObject({ docks: 12, atLeast: false });
  });

  it("only facts without a site and without a count → 1+", () => {
    expect(docksText(dockSummary([f({ vendor: "DJI", model: "DJI Dock 2" })]))).toBe("1+");
  });

  it("sources that disagree never count, but raise disputed", () => {
    const s = dockSummary([f({ vendor: "Unknown", site: "Blankenberge", count: 3 }, "sources_disagree")]);
    expect(s).toMatchObject({ docks: null, disputed: true });
  });

  it("merged facts are skipped", () => {
    expect(dockSummary([f({ vendor: "DJI", count: 5, merged_into: "x" })]).docks).toBeNull();
  });

  it("a service company is the operator, not the maker", () => {
    const s = dockSummary([f({ vendor: "Citymesh", site: "Kuurne", count: 2 }), f({ vendor: "Citymesh", site: "Moen", count: 2 })]);
    expect(s).toMatchObject({ docks: 4, models: [], operators: ["Citymesh"] });
  });

  it("DJI models first, then other makers", () => {
    expect(dockSummary([f({ vendor: "Skydio", model: "Skydio Dock" }), f({ vendor: "DJI", model: "Dock 3" }), f({ vendor: "DJI", model: "Dock 2" })]).models).toEqual([
      "DJI Dock 2",
      "DJI Dock 3",
      "Skydio Dock",
    ]);
  });
});
