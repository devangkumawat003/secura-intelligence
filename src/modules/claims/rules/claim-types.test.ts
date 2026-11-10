import { describe, expect, it } from "vitest";
import { CLAIM_TYPE_SPECS, validateClaimDraft, type ClaimDraft } from "./claim-types";
import { CLAIM_TYPES } from "./vocab";

const base: ClaimDraft = {
  claimType: "stage",
  subjectAccountId: "acc-002",
  subjectPersonId: null,
  stage: "pilot",
  eventDate: "2026-05-14",
  datePrecision: "day",
  value: {},
  quote: "The Guard began a docked-drone pilot in May 2026.",
};

const problemsOf = (draft: ClaimDraft) => {
  const r = validateClaimDraft(draft);
  return r.ok ? [] : r.problems.map((p) => p.field);
};

describe("claim-type registry (FR-SIG-12)", () => {
  it("every claim type in the vocab has a spec", () => {
    expect(Object.keys(CLAIM_TYPE_SPECS).sort()).toEqual([...CLAIM_TYPES].sort());
  });

  it("a valid stage claim passes", () => {
    expect(validateClaimDraft(base)).toMatchObject({ ok: true, stage: "pilot" });
  });

  it.each([
    ["no quote → rejected (evidence or nothing)", { quote: "  " }, "quote"],
    ["stage claim with no stage", { stage: null }, "stage"],
    ["date without precision", { datePrecision: null }, "datePrecision"],
    ["bad date format", { eventDate: "14/05/2026" }, "eventDate"],
    ["no subject organisation", { subjectAccountId: null }, "subjectAccountId"],
    ["a non-stage claim carrying a stage", { claimType: "tender" as const, value: { title: "RFP" }, stage: "pilot" as const }, "stage"],
  ])("%s", (_c, change, field) => {
    expect(problemsOf({ ...base, ...change })).toContain(field);
  });

  it("S-local-12: a stage fact without a stated date is valid", () => {
    expect(validateClaimDraft({ ...base, eventDate: null, datePrecision: null }).ok).toBe(true);
  });

  it("9.3 stage words: future intent cannot support Deployed", () => {
    const fields = problemsOf({ ...base, stage: "deployed", quote: "The police will deploy docked drones next year." });
    expect(fields).toContain("stage");
  });

  it("9.3 stage words: an operating program can be Deployed", () => {
    expect(validateClaimDraft({ ...base, stage: "deployed", quote: "The unit operates three DJI Docks." }).ok).toBe(true);
  });
});

describe("structured values per type (S-7, S-12)", () => {
  it("dock_deployment needs a vendor; count must be a positive integer", () => {
    const dock = { ...base, claimType: "dock_deployment" as const, stage: null, eventDate: null, datePrecision: null };
    expect(problemsOf({ ...dock, value: {} })).toContain("value.vendor");
    expect(problemsOf({ ...dock, value: { vendor: "DJI", count: 0 } })).toContain("value.count");
    expect(validateClaimDraft({ ...dock, value: { vendor: "DJI", model: "Dock 2", count: 3, site: "Santarém" } })).toMatchObject({
      ok: true,
      value: { vendor: "DJI", model: "Dock 2", count: 3, site: "Santarém" },
    });
  });

  it("unknown value keys are stripped", () => {
    const r = validateClaimDraft({ ...base, value: { summary: "Pilot", invented: "x" } });
    expect(r.ok && r.value).toEqual({ summary: "Pilot" });
  });

  it("person_role needs a person and an organisation, a role title and a proof type", () => {
    const role = { ...base, claimType: "person_role" as const, stage: null, eventDate: null, datePrecision: null };
    const fields = problemsOf({ ...role, subjectPersonId: null, value: {} });
    expect(fields).toEqual(expect.arrayContaining(["subjectPersonId", "value.roleTitle", "value.proofType"]));
    expect(
      validateClaimDraft({
        ...role,
        subjectPersonId: "per-002",
        value: { roleTitle: "Commander, Drone Unit", proofType: "named_in_case_study", championRole: "running" },
      }).ok,
    ).toBe(true);
  });
});
