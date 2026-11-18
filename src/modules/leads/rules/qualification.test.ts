import { describe, expect, it } from "vitest";
import {
  DEFAULT_LEAD_PARAMS,
  dockLiveProblem,
  dockProofDate,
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
    proofs: [{ quote: "The agency operates three DJI Dock 2 units.", publishDate: new Date("2026-06-01T00:00:00Z") }],
    eventDate: null,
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
    dockStage: null,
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
    const params = { ...DEFAULT_LEAD_PARAMS, dockVendors: ["DJI", "Skydio"] };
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
    const params = { ...DEFAULT_LEAD_PARAMS, verifiedWithinMonths: 3 };
    expect(leadCandidate(input({ params })).missing).toEqual(["approachable_champion"]);
  });
});

describe("9.12 both parts", () => {
  it("dock and champion → candidate, nothing missing", () => {
    expect(leadCandidate(input())).toEqual({
      isCandidate: true,
      dockClaimId: "clm-dock",
      shownDockClaimId: "clm-dock",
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

describe("9.12 tier (Fit + Intent, rule 9.7 v2): only Tier 1 or 2 can be a lead", () => {
  it.each([
    ["Tier 1 → candidate", 1, true],
    ["Tier 2 → candidate", 2, true],
    ["Tier 3 → not a lead", 3, false],
    ["not scored yet → not a lead", null, false],
  ] as const)("%s", (_c, tier, expected) => {
    const result = leadCandidate(input({ tier }));
    expect(result.isCandidate).toBe(expected);
    expect(result.missing).toEqual(expected ? [] : ["tier"]);
  });

  it("Tier 3 with no champion → both parts missing", () => {
    expect(leadCandidate(input({ tier: 3, champions: [] })).missing).toEqual(["approachable_champion", "tier"]);
  });

  it("qualifyingTiers comes from rule_version params", () => {
    const params = { ...DEFAULT_LEAD_PARAMS, qualifyingTiers: [1] };
    expect(leadCandidate(input({ tier: 2, params })).missing).toEqual(["tier"]);
  });
});

describe("S-local-64: the DJI dock is live (Pilot, Deployed or Expanded, not planned) and its newest proof ≤ 24 months old", () => {
  const at = (iso: string) => new Date(`${iso}T00:00:00Z`);
  const proof = (quote: string, published: string | null) => ({ quote, publishDate: published ? at(published) : null });
  it.each([
    ["present wording, no Dock stage known, proof 5 months old → counts", [proof("The police operate a DJI Dock 3.", "2026-05-20")], null, null, null],
    ["planned: \"will install a DJI Dock\" → not live", [proof("The police will install a DJI Dock 3 next spring.", "2026-09-01")], null, null, "dji_dock_not_live"],
    ["planned in Dutch (\"zal\") → not live", [proof("Het DJI dock zal geïnstalleerd worden op het dak.", "2026-09-01")], null, null, "dji_dock_not_live"],
    ["one planned quote and one present quote → counts", [proof("A DJI Dock will be installed.", "2026-03-01"), proof("Two DJI Docks are now in use.", "2026-08-01")], null, null, null],
    ["Dock stage Pilot → counts", [proof("The force is trialling a DJI Dock 2.", "2026-02-01")], "pilot", null, null],
    ["Dock stage Deployed → counts", [proof("The DJI Dock 2 is in service.", "2026-02-01")], "deployed", null, null],
    ["Dock stage Expanded → counts", [proof("A third DJI Dock went live.", "2026-02-01")], "expanded", null, null],
    ["Dock stage Intent → not live", [proof("The DJI Dock 3 is mentioned.", "2026-02-01")], "intent", null, "dji_dock_not_live"],
    ["Dock stage Procurement → not live", [proof("Tender for a DJI Dock 3.", "2026-02-01")], "procurement", null, "dji_dock_not_live"],
    ["Dock stage Ended → not live", [proof("The DJI Dock 2 was used.", "2026-02-01")], "ended", null, "dji_dock_not_live"],
    ["newest proof 30 months old → too old", [proof("The police operate a DJI Dock 2.", "2024-04-29")], "deployed", null, "dji_dock_too_old"],
    ["exactly 24 months old → counts", [proof("The police operate a DJI Dock 2.", "2024-10-29")], "deployed", null, null],
    ["one old page and one recent page → newest wins, counts", [proof("A DJI Dock 2 is used.", "2022-01-01"), proof("The DJI Dock 2 still flies.", "2026-01-01")], null, null, null],
    ["no page has a publish date, event date 10 months old → counts", [proof("The police operate a DJI Dock 2.", null)], null, "2025-12-29", null],
    ["no page date and no event date → too old (undated never counts)", [proof("The police operate a DJI Dock 2.", null)], null, null, "dji_dock_too_old"],
    ["page dated: the event date is not used", [proof("The police operate a DJI Dock 2.", "2023-01-01")], null, "2026-10-01", "dji_dock_too_old"],
    ["planned and too old → not live first", [proof("The police will buy a DJI Dock.", "2022-01-01")], null, null, "dji_dock_not_live"],
  ] as const)("%s", (_c, proofs, stage, eventDate, expected) => {
    const d = { proofs: [...proofs], eventDate: eventDate ? at(eventDate) : null };
    expect(dockLiveProblem(d, stage, now)).toBe(expected);
    const result = leadCandidate(input({ dockClaims: [dock(d)], dockStage: stage }));
    expect(result.dockClaimId).toBe(expected === null ? "clm-dock" : null);
    expect(result.shownDockClaimId).toBe("clm-dock");
    expect(result.missing).toEqual(expected === null ? [] : [expected]);
  });

  it("dockMaxMonths and dockStages come from rule_version params", () => {
    const old = dock({ proofs: [proof("The police operate a DJI Dock 2.", "2024-04-29")] });
    expect(leadCandidate(input({ dockClaims: [old], params: { ...DEFAULT_LEAD_PARAMS, dockMaxMonths: 36 } })).missing).toEqual([]);
    expect(leadCandidate(input({ dockStage: "pilot", params: { ...DEFAULT_LEAD_PARAMS, dockStages: ["deployed"] } })).missing).toEqual(["dji_dock_not_live"]);
  });

  it("picks a passing dock over a failing one; else too old over not live", () => {
    const planned = dock({ id: "clm-planned", proofs: [proof("A DJI Dock will be installed.", "2026-10-01")] });
    const old = dock({ id: "clm-old", proofs: [proof("A DJI Dock is used.", "2023-01-01")] });
    const good = dock({ id: "clm-good" });
    expect(leadCandidate(input({ dockClaims: [planned, old, good] })).dockClaimId).toBe("clm-good");
    const r = leadCandidate(input({ dockClaims: [planned, old] }));
    expect(r).toMatchObject({ dockClaimId: null, shownDockClaimId: "clm-old", missing: ["dji_dock_too_old"] });
  });

  it("a Likely or non-DJI dock is still \"no Verified DJI dock\", whatever its age", () => {
    expect(leadCandidate(input({ dockClaims: [dock({ confidence: "likely" })] })).missing).toEqual(["confirmed_dji_dock"]);
    expect(leadCandidate(input({ dockClaims: [dock({ value: { vendor: "Skydio" } })] })).shownDockClaimId).toBeNull();
  });

  it("dockProofDate: newest page, else the event date", () => {
    expect(dockProofDate({ proofs: [proof("a", "2025-01-01"), proof("b", "2026-02-02"), proof("c", null)], eventDate: at("2020-01-01") })).toEqual(at("2026-02-02"));
    expect(dockProofDate({ proofs: [proof("a", null)], eventDate: at("2020-01-01") })).toEqual(at("2020-01-01"));
    expect(dockProofDate({ proofs: [], eventDate: null })).toBeNull();
  });
});
