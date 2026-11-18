import { describe, expect, it } from "vitest";
import {
  isDockVendor,
  leadCandidate,
  type DockClaimInput,
  type LeadCandidateInput,
  type LeadChampionInput,
} from "./qualification";

const now = new Date("2026-10-29T00:00:00Z");
const AGENCY = "acc-unit";
const PARENT = "acc-ministry";

function dock(over: Partial<DockClaimInput> = {}): DockClaimInput {
  return {
    id: "clm-dock",
    subjectAccountId: AGENCY,
    confidence: "verified",
    value: { vendor: "DJI", model: "Dock 2", count: 3 },
    ...over,
  };
}

function champ(over: Partial<LeadChampionInput> = {}): LeadChampionInput {
  return {
    id: "chp-1",
    contactStatus: "champion",
    emails: [{ email: "chief@pd.example.gov", status: "valid", suppressed: false }],
    employment: { endDate: null, lastVerifiedAt: new Date("2026-06-01T00:00:00Z") },
    accountSuppressed: false,
    ...over,
  };
}

function input(over: Partial<LeadCandidateInput> = {}): LeadCandidateInput {
  return {
    agencyAccountId: AGENCY,
    dockClaims: [dock()],
    champions: [champ()],
    tier: 1,
    now,
    ...over,
  };
}

describe("9.12 Has a DJI Dock: Confirmed dock_deployment claim at the agency itself (S-local-30)", () => {
  it.each([
    ["Confirmed at the agency", [dock()], "clm-dock"],
    ["Confirmed at the parent body only does not count", [dock({ subjectAccountId: PARENT })], null],
    ["Likely does not count", [dock({ confidence: "likely" })], null],
    ["Unverified does not count", [dock({ confidence: "single_weak_source" })], null],
    ["Contradicted does not count", [dock({ confidence: "sources_disagree" })], null],
    ["claim at an unrelated account does not count", [dock({ subjectAccountId: "acc-other" })], null],
    ["other vendor (Skydio) does not count", [dock({ value: { vendor: "Skydio" } })], null],
    ["no dock claim", [], null],
    [
      "two dock claims, one Likely, one Confirmed → the Confirmed one",
      [dock({ id: "clm-likely", confidence: "likely" }), dock({ id: "clm-conf" })],
      "clm-conf",
    ],
    [
      "parent and agency both Confirmed → the agency claim",
      [dock({ id: "clm-parent", subjectAccountId: PARENT }), dock({ id: "clm-agency" })],
      "clm-agency",
    ],
    [
      "Confirmed at parent, Likely at agency → none",
      [dock({ id: "clm-agency", confidence: "likely" }), dock({ id: "clm-parent", subjectAccountId: PARENT })],
      null,
    ],
  ] as const)("%s", (_c, dockClaims, expected) => {
    const result = leadCandidate(input({ dockClaims: [...dockClaims] }));
    expect(result.dockClaimId).toBe(expected);
    expect(result.isCandidate).toBe(expected !== null);
    if (expected === null) expect(result.missing).toEqual(["confirmed_dji_dock"]);
  });

  it("a claim whose subject is not the agency does not count", () => {
    const result = leadCandidate(input({ dockClaims: [dock({ subjectAccountId: PARENT })] }));
    expect(result.missing).toEqual(["confirmed_dji_dock"]);
  });

  it("dockVendors comes from rule_version params", () => {
    const params = { dockVendors: ["DJI", "Skydio"], verifiedWithinMonths: 12, qualifyingTiers: [1, 2] };
    const result = leadCandidate(input({ dockClaims: [dock({ value: { vendor: "Skydio" } })], params }));
    expect(result.isCandidate).toBe(true);
  });
});

describe("vendor match: case-insensitive on the first word", () => {
  it.each([
    ["DJI", true],
    ["dji", true],
    ["DJI Enterprise", true],
    ["  Dji  Dock ", true],
    ["Skydio", false],
    ["DJIX", false],
    ["", false],
  ] as const)("%j → %s", (vendor, expected) => {
    expect(isDockVendor(vendor, ["DJI"])).toBe(expected);
  });
});

describe("9.12 We can approach: at least one approachable contact (Champion or Decision maker)", () => {
  it.each([
    ["one approachable champion", [champ()], ["chp-1"]],
    ["no champions", [], []],
    ["status Drone advocate", [champ({ contactStatus: "drone_advocate" })], []],
    ["status Not checked yet", [champ({ contactStatus: null })], []],
    ["status Decision maker counts", [champ({ contactStatus: "decision_maker" })], ["chp-1"]],
    // Owner decision 25: no email needed; an opted-out email still blocks.
    ["email bounced still counts", [champ({ emails: [{ email: "a@x.gov", status: "bounced", suppressed: false }] })], ["chp-1"]],
    ["email opted out", [champ({ emails: [{ email: "a@x.gov", status: "valid", suppressed: true }] })], []],
    [
      "verified 13 months ago",
      [champ({ employment: { endDate: null, lastVerifiedAt: new Date("2025-09-29T00:00:00Z") } })],
      [],
    ],
    ["account suppressed", [champ({ accountSuppressed: true })], []],
    [
      "one not relevant, one decision maker → only the decision maker",
      [champ({ id: "chp-lost", contactStatus: "not_relevant" }), champ({ id: "chp-eng", contactStatus: "decision_maker" })],
      ["chp-eng"],
    ],
  ] as const)("%s", (_c, champions, expected) => {
    const result = leadCandidate(input({ champions: [...champions] }));
    expect(result.approachableChampionIds).toEqual(expected);
    expect(result.isCandidate).toBe(expected.length > 0);
    if (expected.length === 0) expect(result.missing).toEqual(["approachable_champion"]);
  });

  it("verifiedWithinMonths from params reaches the champion check", () => {
    const params = { dockVendors: ["DJI"], verifiedWithinMonths: 3, qualifyingTiers: [1, 2] };
    expect(leadCandidate(input({ params })).missing).toEqual(["approachable_champion"]);
  });
});

describe("9.12 both parts", () => {
  it("dock and champion → candidate, nothing missing", () => {
    expect(leadCandidate(input())).toEqual({
      isCandidate: true,
      dockClaimId: "clm-dock",
      approachableChampionIds: ["chp-1"],
      missing: [],
    });
  });

  it("neither → both missing", () => {
    expect(leadCandidate(input({ dockClaims: [], champions: [] })).missing).toEqual([
      "confirmed_dji_dock",
      "approachable_champion",
    ]);
  });
});

describe("9.12 SCUBA tier: only Tier 1 or 2 can be a lead (owner decision 7)", () => {
  it.each([
    ["Tier 1 → candidate", 1, true],
    ["Tier 2 → candidate", 2, true],
    ["Tier 3 → not a lead", 3, false],
    ["not scored yet → not a lead", null, false],
  ] as const)("%s", (_c, tier, expected) => {
    const result = leadCandidate(input({ tier }));
    expect(result.isCandidate).toBe(expected);
    expect(result.missing).toEqual(expected ? [] : ["scuba_tier"]);
  });

  it("Tier 3 with no champion → both parts missing", () => {
    expect(leadCandidate(input({ tier: 3, champions: [] })).missing).toEqual(["approachable_champion", "scuba_tier"]);
  });

  it("qualifyingTiers comes from rule_version params", () => {
    const params = { dockVendors: ["DJI"], verifiedWithinMonths: 12, qualifyingTiers: [1] };
    expect(leadCandidate(input({ tier: 2, params })).missing).toEqual(["scuba_tier"]);
  });
});
