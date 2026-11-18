import { describe, expect, it } from "vitest";
import { DEFAULT_SCORING_PARAMS, monthsAgo, recencyFactor, scoreFitIntent, type FitIntentInput, type ScoreFact } from "./fit-intent";

const today = new Date("2026-11-17T00:00:00Z");
const base: FitIntentInput = { agencyType: "police_local", sizeBand: null, countryPriority: "medium", facts: [], contactStatuses: [] };
const fact = (over: Partial<ScoreFact>): ScoreFact => ({ id: "f1", claimType: "stage", stage: null, vendor: null, title: null, confidence: "verified", knownDate: "2026-10-01", ...over });

describe("rule 9.7 v2 Fit", () => {
  it.each([
    ["local police, medium country, nothing proven", base, 35 + 8 + 12],
    ["national police, high country", { ...base, agencyType: "police_national" as const, countryPriority: "high" as const }, 35 + 20 + 20],
    ["municipality, country unknown", { ...base, agencyType: "municipality" as const, countryPriority: null }, 15 + 8 + 5],
    ["size set by hand wins over the type", { ...base, sizeBand: "national" as const }, 35 + 20 + 12],
    ["a verified drone programme adds 25", { ...base, facts: [fact({ stage: "deployed" })] }, 35 + 8 + 12 + 25],
  ])("%s", (_c, input, fit) => expect(scoreFitIntent(input, today).fit).toBe(fit));
});

describe("rule 9.7 v2 Intent", () => {
  it.each([
    ["a recent verified DJI dock", [fact({ claimType: "dock_deployment", vendor: "DJI" })], 40],
    ["a likely DJI dock", [fact({ claimType: "dock_deployment", vendor: "DJI", confidence: "likely" })], 24],
    ["a DJI dock 9 months old", [fact({ claimType: "dock_deployment", vendor: "DJI", knownDate: "2026-02-01" })], 24],
    ["a dock with no maker", [fact({ claimType: "dock_deployment", vendor: "Unknown" })], 20],
    ["a dock tender", [fact({ claimType: "tender", title: "Supply of drone docking stations" })], 25],
    ["a drone tender", [fact({ claimType: "tender", title: "Supply of drones" })], 15],
    ["five pilots count once", [1, 2, 3, 4, 5].map((i) => fact({ id: `p${i}`, stage: "pilot" })), 20],
    ["sources disagree counts nothing", [fact({ claimType: "dock_deployment", vendor: "DJI", confidence: "sources_disagree" })], 0],
  ])("%s", (_c, facts, intent) => expect(scoreFitIntent({ ...base, facts }, today).intent).toBe(intent));

  it("a Champion or Decision maker adds 5; capped at 100", () => {
    expect(scoreFitIntent({ ...base, contactStatuses: ["decision_maker"] }, today).intent).toBe(5);
    const many = ["dock_deployment", "tender", "grant", "waiver"].map((t, i) => fact({ id: `x${i}`, claimType: t, vendor: "DJI", title: "dock" }));
    expect(scoreFitIntent({ ...base, facts: [...many, fact({ id: "s", stage: "pilot" })], contactStatuses: ["champion"] }, today).intent).toBe(100);
  });
});

describe("rule 9.7 v2 tier (cut-off 60)", () => {
  it.each([
    ["both high", 1, { ...base, agencyType: "police_national" as const, countryPriority: "high" as const, facts: [fact({ claimType: "dock_deployment", vendor: "DJI" }), fact({ id: "t", claimType: "tender", title: "dock" })] }],
    ["Fit only", 2, { ...base, agencyType: "police_national" as const, countryPriority: "high" as const }],
    ["neither", 3, base],
  ] as [string, number, FitIntentInput][])("%s → Tier %s", (_c, tier, input) => expect(scoreFitIntent(input, today).tier).toBe(tier));
});

describe("recency", () => {
  it.each([
    ["2026-10-01", 1],
    ["2026-03-01", 0.6],
    ["2025-06-01", 0.3],
    ["2020-01-01", DEFAULT_SCORING_PARAMS.olderFactor],
    [null, DEFAULT_SCORING_PARAMS.olderFactor],
  ] as const)("%s → %s", (date, f) => expect(recencyFactor(date, today)).toBe(f));
  it("months between dates", () => expect(monthsAgo("2026-05-17", today)).toBe(6));
});
