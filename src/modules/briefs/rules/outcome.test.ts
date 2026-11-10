import { describe, expect, it } from "vitest";
import { canChangeStatus, canSetOutcome, outcomeFromActivity, BRIEF_ACTORS, type BriefActor } from "./outcome";
import { BRIEF_STATUSES, OUTCOME_STAGES, type BriefStatus } from "./vocab";

describe("FR-BRIEF-6 / G.4 record_outcome(): outcome never moves backwards", () => {
  const pairs = OUTCOME_STAGES.flatMap((from, i) => OUTCOME_STAGES.map((to, j) => [from, to, i, j] as const));
  it.each(pairs)("%s → %s", (from, to, i, j) => {
    const result = canSetOutcome(from, to);
    expect(result.allowed).toBe(j > i);
    if (i === j) expect(result.reason).toBe("no_change");
  });
});

describe("FR-BRIEF-6: outcome set only from activity, genuine replies only", () => {
  it.each([
    ["none + sent → sent", "none", "sent", "sent"],
    ["sent + genuine reply → replied", "sent", "genuine_reply", "replied"],
    ["sent + out-of-office / bounce / unsubscribe → unchanged", "sent", "non_genuine_reply", "sent"],
    ["none + non-genuine reply → unchanged", "none", "non_genuine_reply", "none"],
    ["replied + meeting held → meeting", "replied", "meeting_held", "meeting"],
    ["sent + meeting held → meeting (skips forward)", "sent", "meeting_held", "meeting"],
    ["none + genuine reply → replied", "none", "genuine_reply", "replied"],
    ["meeting + another send → stays meeting (never backwards)", "meeting", "sent", "meeting"],
    ["meeting + genuine reply → stays meeting", "meeting", "genuine_reply", "meeting"],
    ["replied + genuine reply → stays replied", "replied", "genuine_reply", "replied"],
    ["lead + meeting held → stays lead", "lead", "meeting_held", "lead"],
  ] as const)("%s", (_c, current, activity, expected) => {
    expect(outcomeFromActivity(current, activity)).toBe(expected);
  });
});

/** Every allowed (from, to, actor, readinessOk). Everything else is refused. */
const ALLOWED: ReadonlyArray<readonly [BriefStatus, BriefStatus, BriefActor, boolean, string]> = [
  ["draft", "ready", "approver", true, "4.1: approver marks Ready when readiness passes"],
  ["draft", "ready", "admin", true, "4.1: admin marks Ready when readiness passes"],
  ...(["approver", "admin"] as const).flatMap((actor) =>
    [true, false].map((ok) => ["ready", "draft", actor, ok, "approver/admin returns a brief to Draft"] as const),
  ),
  ...(["draft", "ready"] as const).flatMap((from) =>
    (["member", "approver", "admin"] as const).flatMap((actor) =>
      [true, false].map((ok) => [from, "archived", actor, ok, "any person archives"] as const),
    ),
  ),
];

describe("FR-BRIEF-6 status: allowed changes", () => {
  it.each(ALLOWED)("%s → %s by %s (readinessOk=%s): %s", (from, to, actor, readinessOk) => {
    expect(canChangeStatus({ from, to, actor, readinessOk })).toEqual({ allowed: true });
  });
});

describe("FR-BRIEF-6 status: every other change is refused with a reason", () => {
  const isAllowed = (from: BriefStatus, to: BriefStatus, actor: BriefActor, ok: boolean) =>
    ALLOWED.some(([f, t, a, o]) => f === from && t === to && a === actor && o === ok);
  const refused = BRIEF_STATUSES.flatMap((from) =>
    BRIEF_STATUSES.flatMap((to) =>
      BRIEF_ACTORS.flatMap((actor) =>
        [true, false].filter((ok) => !isAllowed(from, to, actor, ok)).map((ok) => [from, to, actor, ok] as const),
      ),
    ),
  );

  it.each(refused)("%s → %s by %s (readinessOk=%s) is refused", (from, to, actor, readinessOk) => {
    const result = canChangeStatus({ from, to, actor, readinessOk });
    expect(result.allowed).toBe(false);
    expect(result.reason).toBeTruthy();
  });

  it.each([
    ["a webhook never changes status", "draft", "ready", "webhook", true, /webhook/],
    ["a webhook cannot archive either", "ready", "archived", "webhook", true, /webhook/],
    ["a member cannot mark Ready (4.1)", "draft", "ready", "member", true, /approver or admin/],
    ["G.4 set_brief_ready(): not ready → refused", "draft", "ready", "approver", false, /readiness/],
    ["Archived is terminal", "archived", "draft", "admin", true, /final/],
    ["same status is not a change", "ready", "ready", "approver", true, "no_change"],
    ["a member cannot return a Ready brief to Draft", "ready", "draft", "member", true, /approver or admin/],
  ] as const)("%s", (_c, from, to, actor, readinessOk, reason) => {
    expect(canChangeStatus({ from, to, actor, readinessOk }).reason).toMatch(reason);
  });
});
