import { describe, expect, it } from "vitest";
import { DEFAULT_SCORING_PARAMS, monthsAgo, recencyFactor, scoreFitIntent, scoringParamsSchema, tierOf, type FitIntentInput, type ScoreFact } from "./fit-intent";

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
    ["Fit only, no Intent (option B)", 3, { ...base, agencyType: "police_national" as const, countryPriority: "high" as const }],
    ["Fit with some Intent", 2, { ...base, agencyType: "police_national" as const, countryPriority: "high" as const, contactStatuses: ["champion"] }],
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

describe("rule 9.7 v3 tierOf (owner decision 19 Nov 2026, option B; cut-off 60, Intent above 0 with Fit)", () => {
  it.each([
    ["Fit 60, Intent 60 → both", 60, 60, 1],
    ["Fit 100, Intent 100", 100, 100, 1],
    ["Fit 60, Intent 0 → Fit alone is not enough", 60, 0, 3],
    ["Fit 100, Intent 0", 100, 0, 3],
    ["Fit 60, Intent 1 → Fit with some Intent", 60, 1, 2],
    ["Fit 60, Intent 59", 60, 59, 2],
    ["Fit 59, Intent 1 → Fit below the cut-off", 59, 1, 3],
    ["Fit 0, Intent 60 → Intent alone is enough", 0, 60, 2],
    ["Fit 59, Intent 60", 59, 60, 2],
    ["Fit 0, Intent 59", 0, 59, 3],
    ["Fit 0, Intent 0", 0, 0, 3],
  ] as const)("%s → Tier %s", (_c, fit, intent, tier) => expect(tierOf(fit, intent)).toBe(tier));

  it("the Intent bar with Fit is a param; a negative value is rule A (Fit alone)", () => {
    const ruleA = { ...DEFAULT_SCORING_PARAMS, tier2IntentAboveWithFit: -1 };
    expect(tierOf(60, 0, ruleA)).toBe(2);
    expect(tierOf(59, 0, ruleA)).toBe(3);
    expect(tierOf(60, 10, { ...DEFAULT_SCORING_PARAMS, tier2IntentAboveWithFit: 10 })).toBe(3);
    expect(tierOf(60, 11, { ...DEFAULT_SCORING_PARAMS, tier2IntentAboveWithFit: 10 })).toBe(2);
  });

  it("scoreFitIntent uses tierOf", () => {
    const fitOnly = { ...base, agencyType: "police_national" as const, countryPriority: "high" as const };
    const s = scoreFitIntent(fitOnly, today);
    expect([s.fit, s.intent, s.tier]).toEqual([75, 0, 3]);
    expect(scoreFitIntent(fitOnly, today, { ...DEFAULT_SCORING_PARAMS, tier2IntentAboveWithFit: -1 }).tier).toBe(2);
  });

  it("the params schema needs the field and keeps the default", () => {
    expect(DEFAULT_SCORING_PARAMS.tier2IntentAboveWithFit).toBe(0);
    expect(scoringParamsSchema.safeParse(DEFAULT_SCORING_PARAMS).success).toBe(true);
    const without: Partial<typeof DEFAULT_SCORING_PARAMS> = { ...DEFAULT_SCORING_PARAMS };
    delete without.tier2IntentAboveWithFit;
    expect(scoringParamsSchema.safeParse(without).success).toBe(false);
  });
});
