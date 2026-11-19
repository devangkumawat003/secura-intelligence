import { describe, expect, it } from "vitest";
import { DEFAULT_PROOF_QUOTE_PARAMS } from "@/modules/claims";
import { DEFAULT_FACT_JOIN_PARAMS } from "@/modules/claims/rules/fact-join";
import { planCleanup, type PlanClaim, type PlanEvidence, type PlanInput, type PlanPage } from "../../scripts/dev/phase3-cleanup-plan";

/** S-local-74 planner: each step applies the existing rule; a person's decision holds the fact. */
const claim = (over: Partial<PlanClaim> = {}): PlanClaim => ({
  id: "c1", claimType: "stage", accountId: "a1", personId: null, value: {}, stage: "deployed", eventDate: null, datePrecision: null,
  dateSourceItemId: null, confidence: "verified", override: null, lockedFields: [], pendingBatch: false, createdAt: "2026-01-01T00:00:00Z", ...over,
});
const page = (id: string, publishDate: string, tier: PlanPage["tier"] = "strong"): PlanPage => ({ id, tier, originItemId: null, publishDate, fetchedAt: null });
const ev = (id: string, claimId: string, sourceItemId: string, quote: string, createdAt: string, capturedVia = "ai_extract"): PlanEvidence => ({
  id, claimId, sourceItemId, quote, stance: "supports", capturedVia, createdAt,
});
const input = (claims: PlanClaim[], evidence: PlanEvidence[], pages: PlanPage[], pageText = new Map<string, string>()): PlanInput => ({
  claims, evidence, answers: [], pages: new Map(pages.map((p) => [p.id, p])), pageText, usedBy: new Map(),
  params: { factJoin: DEFAULT_FACT_JOIN_PARAMS, proofQuote: DEFAULT_PROOF_QUOTE_PARAMS, confidence: { strongOriginsToConfirm: 2 } },
});

describe("phase 3 clean-up planner", () => {
  it("rule 9.4 v3: undated pages more than 12 months apart become two facts; labels follow", () => {
    const plan = planCleanup(
      input([claim()], [ev("e1", "c1", "p1", "The police deploy drones.", "2026-01-01"), ev("e2", "c1", "p2", "Drones are deployed.", "2026-02-01")], [page("p1", "2021-03-01"), page("p2", "2026-03-01")]),
    );
    expect(plan.splits).toHaveLength(1);
    expect(plan.splits[0]).toMatchObject({ claimId: "c1", evidenceIds: ["e2"], reasonCode: "far_apart" });
    expect(plan.labels.find((l) => l.claimId === "c1")).toMatchObject({ from: "verified", to: "likely" });
  });

  it("pages within 12 months stay one fact", () => {
    const plan = planCleanup(
      input([claim()], [ev("e1", "c1", "p1", "a", "2026-01-01"), ev("e2", "c1", "p2", "b", "2026-02-01")], [page("p1", "2026-01-01"), page("p2", "2026-06-01")]),
    );
    expect(plan.splits).toHaveLength(0);
  });

  it("a hand-set label holds the fact", () => {
    const plan = planCleanup(
      input([claim({ override: "verified" })], [ev("e1", "c1", "p1", "a", "2026-01-01"), ev("e2", "c1", "p2", "b", "2026-02-01")], [page("p1", "2021-01-01"), page("p2", "2026-01-01")]),
    );
    expect(plan.splits).toHaveLength(0);
    expect(plan.held).toEqual([expect.objectContaining({ step: "split", claimId: "c1", why: "evidence label set by hand" })]);
  });

  it("form-label proofs are archived; a fact left with none is set aside; a hand-added one stays", () => {
    const plan = planCleanup(
      input(
        [claim({ id: "t1", claimType: "tender", stage: null, value: { title: "Drones" } }), claim({ id: "t2", claimType: "tender", stage: null, value: { title: "Docks" } })],
        [ev("e1", "t1", "p1", "Address for submission: Oslo", "2026-01-01"), ev("e2", "t2", "p2", "Address for submission: Bergen", "2026-01-01", "manual")],
        [page("p1", "2026-01-01"), page("p2", "2026-01-01")],
      ),
    );
    expect(plan.archiveEvidence.map((a) => a.evidenceId)).toEqual(["e1"]);
    expect(plan.archiveClaims).toEqual([{ claimId: "t1" }]);
    expect(plan.held).toEqual([expect.objectContaining({ step: "labels", claimId: "t2" })]);
  });

  it("dock maker: named only in an unrelated sentence → Unknown; a proof naming the maker's dock keeps it", () => {
    const text = "The fire service put a drone in a box on the roof of its station.\n\nElsewhere, Citymesh sells drones to companies.";
    const plan = planCleanup(
      input(
        [claim({ id: "d1", claimType: "dock_deployment", stage: null, value: { vendor: "Citymesh" } }), claim({ id: "d2", claimType: "dock_deployment", stage: null, value: { vendor: "DJI" } })],
        [
          ev("e1", "d1", "p1", "The fire service put a drone in a box on the roof of its station.", "2026-01-01"),
          ev("e2", "d1", "p1", "Elsewhere, Citymesh sells drones to companies.", "2026-01-02"),
          ev("e3", "d2", "p2", "The police use a DJI Dock 2 at the station.", "2026-01-01"),
        ],
        [page("p1", "2026-01-01"), page("p2", "2026-01-01")],
        new Map([["p1", text]]),
      ),
    );
    expect(plan.vendors).toEqual([expect.objectContaining({ claimId: "d1", from: "Citymesh", to: "Unknown" })]);
  });

  it("missing date: only a date with its year in a proof's own words", () => {
    const plan = planCleanup(
      input(
        [claim({ id: "s1" }), claim({ id: "s2" })],
        [ev("e1", "s1", "p1", "Since 12 March 2025 the police deploy drones.", "2026-01-01"), ev("e2", "s2", "p2", "On 12 March the police deploy drones.", "2026-01-01")],
        [page("p1", "2026-01-01"), page("p2", "2026-01-01")],
      ),
    );
    expect(plan.dates).toEqual([expect.objectContaining({ claimId: "s1", eventDate: "2025-03-12", precision: "day" })]);
  });
});
