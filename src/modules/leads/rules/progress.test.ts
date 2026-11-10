import { describe, expect, it } from "vitest";
import { canAdvance, disqualify, isOpenLead, isTerminal, progressFromActivity } from "./progress";
import { DISQUALIFY_REASONS, LEAD_STATUSES, type LeadActivity, type LeadStatus } from "./vocab";

describe("FR-LOOP-5 canAdvance: forward only, terminal states final", () => {
  it.each([
    ["qualified", "contacted", true],
    ["contacted", "interested", true],
    ["interested", "meeting", true],
    ["meeting", "pipeline_entry", true],
    ["qualified", "meeting", true], // skipping ahead is allowed
    ["qualified", "pipeline_entry", true],
    ["contacted", "pipeline_entry", true],
    ["contacted", "qualified", false], // backwards
    ["meeting", "interested", false],
    ["interested", "contacted", false],
    ["meeting", "meeting", false], // no-op is not an advance
    ["pipeline_entry", "meeting", false], // terminal
    ["disqualified", "qualified", false], // terminal
    ["disqualified", "contacted", false],
    ["qualified", "disqualified", false], // needs disqualify() with a reason
  ] as const)("%s → %s: %s", (from, to, expected) => {
    expect(canAdvance(from, to).allowed).toBe(expected);
  });

  it("a refusal says why", () => {
    const result = canAdvance("meeting", "contacted");
    expect(result.allowed).toBe(false);
    if (!result.allowed) expect(result.reason).toMatch(/backwards/);
  });
});

describe("9.12 disqualify: any non-terminal status, with a reason", () => {
  it.each(DISQUALIFY_REASONS.filter((r) => r !== "other"))("reason %s → ok", (reason) => {
    expect(disqualify({ from: "qualified", reason })).toEqual({ ok: true, reason, note: null });
  });

  it.each([
    ["other with a note → ok", "qualified", "other", "Agency merged into state police", { ok: true, reason: "other", note: "Agency merged into state police" }],
    ["other without a note → note_required", "qualified", "other", undefined, { ok: false, error: "note_required" }],
    ["other with a blank note → note_required", "qualified", "other", "   ", { ok: false, error: "note_required" }],
    ["no reason → reason_required", "contacted", null, undefined, { ok: false, error: "reason_required" }],
    ["blank reason → reason_required", "contacted", "  ", undefined, { ok: false, error: "reason_required" }],
    ["unknown reason → unknown_reason", "contacted", "too_small", undefined, { ok: false, error: "unknown_reason" }],
    ["from meeting → ok", "meeting", "existing_relationship", undefined, { ok: true, reason: "existing_relationship", note: null }],
    ["from pipeline_entry → terminal", "pipeline_entry", "wrong_unit", undefined, { ok: false, error: "terminal" }],
    ["already disqualified → terminal", "disqualified", "wrong_unit", undefined, { ok: false, error: "terminal" }],
  ] as const)("%s", (_c, from, reason, note, expected) => {
    expect(disqualify({ from, reason, note })).toEqual(expected);
  });

  it("an optional note is kept, trimmed", () => {
    expect(disqualify({ from: "interested", reason: "dock_decommissioned", note: " Dock removed 2026 " })).toEqual({
      ok: true,
      reason: "dock_decommissioned",
      note: "Dock removed 2026",
    });
  });
});

describe("FR-LOOP-5 progressFromActivity: set only from activity, never backwards", () => {
  it.each([
    ["qualified", "sent", "contacted"],
    ["qualified", "genuine_reply", "interested"],
    ["qualified", "meeting_held", "meeting"],
    ["qualified", "crm_pipeline_entry", "pipeline_entry"],
    ["contacted", "genuine_reply", "interested"],
    ["interested", "meeting_held", "meeting"],
    ["meeting", "crm_pipeline_entry", "pipeline_entry"],
    ["contacted", "sent", "contacted"], // a second send changes nothing
    ["interested", "sent", "interested"], // a later send never moves it back
    ["meeting", "genuine_reply", "meeting"],
    ["pipeline_entry", "meeting_held", "pipeline_entry"],
    ["disqualified", "genuine_reply", "disqualified"], // never moves a disqualified lead
    ["disqualified", "crm_pipeline_entry", "disqualified"],
  ] as const satisfies ReadonlyArray<readonly [LeadStatus, LeadActivity, LeadStatus]>)(
    "%s + %s → %s",
    (current, activity, expected) => {
      expect(progressFromActivity(current, activity)).toBe(expected);
    },
  );
});

describe("open lead (FR-LOOP-4 one open lead per account and program)", () => {
  it.each(LEAD_STATUSES.map((s) => [s, s !== "disqualified"] as const))("%s → open %s", (status, expected) => {
    expect(isOpenLead(status)).toBe(expected);
  });

  it.each([
    ["pipeline_entry", true],
    ["disqualified", true],
    ["meeting", false],
    ["qualified", false],
  ] as const)("%s terminal → %s", (status, expected) => {
    expect(isTerminal(status)).toBe(expected);
  });
});
