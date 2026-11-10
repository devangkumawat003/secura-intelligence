import { describe, expect, it } from "vitest";
import { briefReadiness, type ReadinessInput } from "./readiness";
import { BRIEF_QUESTIONS } from "./vocab";

function readyBrief(overrides: Partial<ReadinessInput> = {}): ReadinessInput {
  return {
    answers: {
      q1_account_why: "GNR, national gendarmerie, Tier 1.",
      q2_trigger: "Confirmed pilot, March 2026.",
      q3_champion: "Commander Maria Costa, running the drone unit.",
      q4_angle: "She said docks cut response time in half.",
      q5_path_in: "Shared event: IETF 2026.",
    },
    ownerUserId: "user-1",
    nextAction: "Email Maria",
    dueDate: new Date("2026-11-15T00:00:00Z"),
    suppression: { suppressed: false, reasons: [] },
    stillInRole: { ok: true },
    ...overrides,
  };
}

const codes = (input: ReadinessInput) => briefReadiness(input).problems.map((p) => p.code);

describe("9.10 / FR-BRIEF-1: any blank answer keeps the brief in Draft", () => {
  it("all five answered, owner, action, due, not suppressed, verified → Ready", () => {
    expect(briefReadiness(readyBrief())).toEqual({ ready: true, problems: [] });
  });

  it.each(BRIEF_QUESTIONS.flatMap((q) => [[q.key, null] as const, [q.key, "   \n "] as const]))(
    "%s = %j → blank_answer",
    (key, value) => {
      const base = readyBrief();
      const result = briefReadiness({ ...base, answers: { ...base.answers, [key]: value } });
      expect(result.ready).toBe(false);
      expect(result.problems.map((p) => p.code)).toEqual([`blank_answer:${key}`]);
    },
  );

  it("one problem per blank answer, in question order", () => {
    const base = readyBrief();
    expect(codes({ ...base, answers: { ...base.answers, q2_trigger: "", q5_path_in: null } })).toEqual([
      "blank_answer:q2_trigger",
      "blank_answer:q5_path_in",
    ]);
  });
});

describe("FR-BRIEF-2: every brief has an owner, a next action and a due date", () => {
  it.each([
    ["no owner", { ownerUserId: null }, "missing_owner"],
    ["blank next action", { nextAction: " " }, "missing_next_action"],
    ["no next action", { nextAction: null }, "missing_next_action"],
    ["no due date", { dueDate: null }, "missing_due_date"],
  ] as const)("%s → %s", (_c, overrides, code) => {
    expect(codes(readyBrief(overrides))).toEqual([code]);
  });
});

describe("9.9 suppression: no Ready brief for a suppressed agency or email", () => {
  it("suppressed → problem listing the reasons", () => {
    const result = briefReadiness(readyBrief({ suppression: { suppressed: true, reasons: ["customer", "opted_out"] } }));
    expect(result.ready).toBe(false);
    expect(result.problems).toHaveLength(1);
    expect(result.problems[0]?.code).toBe("suppressed");
    expect(result.problems[0]?.message).toContain("customer");
    expect(result.problems[0]?.message).toContain("opted_out");
  });
});

describe("FR-CHAMP-6: champion employment verified within 12 months", () => {
  it.each(["employment_ended", "never_verified", "verification_stale"])("%s → champion_not_verified", (code) => {
    const message = `still-in-role: ${code}`;
    const result = briefReadiness(readyBrief({ stillInRole: { ok: false, code, message } }));
    expect(result.problems).toEqual([{ code: "champion_not_verified", message }]);
  });
});

it("every problem is reported at once", () => {
  const result = briefReadiness({
    answers: { q1_account_why: null, q2_trigger: null, q3_champion: null, q4_angle: null, q5_path_in: null },
    ownerUserId: null,
    nextAction: null,
    dueDate: null,
    suppression: { suppressed: true, reasons: [] },
    stillInRole: { ok: false, code: "never_verified", message: "never verified" },
  });
  expect(result.ready).toBe(false);
  expect(result.problems).toHaveLength(10);
});
