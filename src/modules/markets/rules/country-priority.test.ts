import { describe, expect, it } from "vitest";
import {
  countryPriority,
  countryPriorityWhy,
  dockClassOf,
  effectivePriority,
  priorityBucket,
  type CountryPriorityInput,
  type DockFactInput,
} from "./country-priority";

const base: CountryPriorityInput = { djiVerified: 0, djiNotVerified: 0, bindingRule: false, policeFireBan: false };

describe("9.14 country priority", () => {
  const rows: Array<[string, Partial<CountryPriorityInput>, ReturnType<typeof countryPriority>]> = [
    ["High: 2 Verified DJI docks, no binding rule", { djiVerified: 2 }, "high"],
    ["High: 3 Verified DJI docks", { djiVerified: 3 }, "high"],
    ["Medium: 2 Verified but a binding rule covers police or fire", { djiVerified: 2, bindingRule: true }, "medium"],
    ["Medium: 1 Verified DJI dock", { djiVerified: 1 }, "medium"],
    ["Medium: 1 DJI dock not Verified", { djiNotVerified: 1 }, "medium"],
    ["Medium: binding rule but no ban", { djiNotVerified: 3, bindingRule: true }, "medium"],
    ["Low: a ban covers police or fire", { djiVerified: 2, bindingRule: true, policeFireBan: true }, "low"],
    ["Low: no DJI dock", {}, "low"],
  ];
  for (const [name, input, want] of rows) {
    it(name, () => expect(countryPriority({ ...base, ...input })).toBe(want));
  }

  it("cut-offs come from the rule version params", () => {
    expect(countryPriority({ ...base, djiVerified: 2 }, { highMinVerifiedDji: 3, mediumMinDji: 1 })).toBe("medium");
    expect(countryPriority({ ...base, djiNotVerified: 1 }, { highMinVerifiedDji: 2, mediumMinDji: 2 })).toBe("low");
  });

  it("a person's value wins over the computed one", () => {
    expect(effectivePriority("low", "high")).toBe("high");
    expect(effectivePriority("medium", null)).toBe("medium");
  });

  it("Low with no dock is the No dock found bucket, unless set by hand", () => {
    expect(priorityBucket("low", 0, false)).toBe("no_dock");
    expect(priorityBucket("low", 1, false)).toBe("low");
    expect(priorityBucket("low", 0, true)).toBe("low");
  });
});

describe("dock class per account (strongest proof, counted once)", () => {
  const f = (vendor: string | null, confidence: string, confidenceOverride: string | null = null): DockFactInput => ({ vendor, confidence, confidenceOverride });
  const rows: Array<[string, DockFactInput[], ReturnType<typeof dockClassOf>]> = [
    ["no facts", [], null],
    ["DJI Verified beats a competitor", [f("Citymesh", "likely"), f("DJI", "verified")], "dji_verified"],
    ["hand-set Verified counts", [f("DJI Dock 2", "single_weak_source", "verified")], "dji_verified"],
    ["DJI not Verified", [f("DJI", "likely")], "dji_not_verified"],
    ["Sources disagree is not Verified", [f("dji", "sources_disagree")], "dji_not_verified"],
    ["competitor beats maker not named", [f("Unknown", "verified"), f("Citymesh", "verified")], "competitor"],
    ["maker not named", [f("Unknown", "verified"), f(null, "likely"), f("", "likely")], "maker_not_named"],
  ];
  for (const [name, facts, want] of rows) {
    it(name, () => expect(dockClassOf(facts)).toBe(want));
  }
});

describe("Why line", () => {
  const w = { ...base, djiVerifiedByHand: 0, competitor: 0, makerNotNamed: 0, openDockTenders: 0 };
  it("High names the Verified docks and the hand-set ones", () => {
    expect(countryPriorityWhy({ ...w, djiVerified: 2, djiVerifiedByHand: 1 })).toBe("2 Verified DJI docks (1 set by hand); no legally binding rule");
  });
  it("High with open tenders", () => {
    expect(countryPriorityWhy({ ...w, djiVerified: 2, openDockTenders: 3 })).toBe("2 Verified DJI docks, 3 open dock tenders");
  });
  it("Medium with none Verified", () => {
    expect(countryPriorityWhy({ ...w, djiNotVerified: 2 })).toBe("2 DJI docks, none Verified");
    expect(countryPriorityWhy({ ...w, djiNotVerified: 1 })).toBe("1 DJI dock, not Verified yet");
  });
  it("Low lists competitor and unnamed docks", () => {
    expect(countryPriorityWhy({ ...w, competitor: 1, makerNotNamed: 1 })).toBe("1 competitor dock, 1 dock, maker not named");
    expect(countryPriorityWhy(w)).toBe("No dock found");
  });
});
