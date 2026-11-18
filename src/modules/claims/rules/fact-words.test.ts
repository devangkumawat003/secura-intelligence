import { describe, expect, it } from "vitest";
import { factSentence, plainDate, proofExplanation } from "./fact-words";

const base = { accountName: "Tagus Regional Guard", personName: null, stage: null, eventDate: null, datePrecision: null, value: {} };

describe("factSentence: one plain sentence per fact", () => {
  it.each([
    ["stage", { ...base, claimType: "stage" as const, stage: "pilot" as const, eventDate: "2026-05-14", datePrecision: "month" as const }, "Tagus Regional Guard is testing drones (pilot) (May 2026)."],
    ["dock model already names the vendor", { ...base, claimType: "dock_deployment" as const, value: { vendor: "DJI", model: "DJI Dock 3", count: null, site: null } }, "Tagus Regional Guard has DJI Dock 3 docks."],
    ["dock with count, model and site", { ...base, claimType: "dock_deployment" as const, value: { vendor: "DJI", model: "Dock 2", count: 3, site: "Santarém" } }, "Tagus Regional Guard has 3 DJI Dock 2 docks at Santarém."],
    ["one dock", { ...base, claimType: "dock_deployment" as const, value: { vendor: "DJI", count: 1 } }, "Tagus Regional Guard has 1 DJI dock."],
    ["dock, vendor unknown", { ...base, claimType: "dock_deployment" as const, value: { vendor: "Unknown" } }, "Tagus Regional Guard has a dock (vendor unknown)."],
    ["docks at a site, vendor unknown", { ...base, claimType: "dock_deployment" as const, value: { vendor: "Unknown", count: 4, site: "Affligem" } }, "Tagus Regional Guard has 4 docks at Affligem (vendor unknown)."],
    ["person's role", { ...base, claimType: "person_role" as const, personName: "Maria Costa", value: { roleTitle: "Commander, Drone Unit" } }, "Maria Costa is Commander, Drone Unit at Tagus Regional Guard."],
    ["person's role without a title", { ...base, claimType: "person_role" as const, personName: "Ana Silva", value: {} }, "Ana Silva has a role in the drone program at Tagus Regional Guard."],
    ["tender", { ...base, claimType: "tender" as const, value: { title: "Docked drones RFP" } }, "Tagus Regional Guard published a tender: Docked drones RFP."],
  ])("%s", (_c, input, expected) => {
    expect(factSentence(input)).toBe(expected);
  });
});

describe("plainDate", () => {
  it.each([
    ["2026-05-14", "day", "14 May 2026"],
    ["2026-05-01", "month", "May 2026"],
    ["2026-01-01", "year", "2026"],
    [null, null, ""],
  ] as const)("%s / %s → %s", (d, p, expected) => {
    expect(plainDate(d, p)).toBe(expected);
  });
});

describe("proofExplanation: what would make it proven", () => {
  const counts = (primary: number, strong: number, weak: number) => ({ primary, strong, weak });
  it("Probably true with one trusted source", () => {
    expect(proofExplanation({ label: "likely", disputed: false, supportingOrigins: counts(0, 1, 0), strongOriginsToConfirm: 2 })).toBe(
      "1 trusted source so far. The agency's own page, or one more independent trusted source, makes it proven.",
    );
  });
  it("Proven by the agency's own source, with a weaker disagreement", () => {
    expect(proofExplanation({ label: "verified", disputed: true, supportingOrigins: counts(1, 0, 0), strongOriginsToConfirm: 2 })).toMatch(
      /^Proven by the agency's own source\. A weaker source disagrees/,
    );
  });
  it("Not proven yet with weak sources only", () => {
    expect(proofExplanation({ label: "single_weak_source", disputed: false, supportingOrigins: counts(0, 0, 2), strongOriginsToConfirm: 2 })).toMatch(/Only weak sources/);
  });
});
