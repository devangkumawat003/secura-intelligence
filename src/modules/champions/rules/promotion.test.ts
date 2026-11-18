import { describe, expect, it } from "vitest";
import { CONFIDENCE_LABELS } from "@/modules/claims";
import { canCreateCandidate, canTransition, CHAMPION_ACTORS, type ChampionActor } from "./promotion";
import { CHAMPION_STATUSES, type ChampionStatus } from "./vocab";

describe("9.8 row 1 / FR-CHAMP-3: only a Confirmed claim creates a Candidate", () => {
  it.each([
    ["Confirmed proof claim → Candidate allowed", "verified", true],
    ["Likely proof claim → refused", "likely", false],
    ["Unverified proof claim → refused", "single_weak_source", false],
    ["Contradicted proof claim → refused", "sources_disagree", false],
    ["title only, no claim → refused (FR-CHAMP acceptance)", null, false],
  ] as const)("%s", (_c, confidence, ok) => {
    const result = canCreateCandidate({ proofClaimConfidence: confidence });
    expect(result.ok).toBe(ok);
    if (!result.ok) expect(result.code).toBe("proof_not_confirmed");
  });
});

/** Every allowed (from, to, actor). Anything not listed must be refused. */
const ALLOWED: ReadonlyArray<readonly [ChampionStatus, ChampionStatus, ChampionActor, string]> = [
  ["candidate", "engaged", "webhook", "9.8 row 2: genuine reply from the webhook"],
  ["candidate", "engaged", "system", "9.8 row 2: held meeting from activity"],
  ["candidate", "champion", "approver", "9.8 row 3: approver promotes a candidate"],
  ["candidate", "champion", "admin", "9.8 row 3: admin promotes a candidate"],
  ["engaged", "champion", "approver", "9.8 row 3: approver promotes an engaged champion"],
  ["engaged", "champion", "admin", "9.8 row 3: admin promotes an engaged champion"],
  ["candidate", "lost", "approver", "9.8 row 4: said no"],
  ["candidate", "lost", "admin", "9.8 row 4: said no"],
  ["candidate", "lost", "system", "9.8 row 4 / FR-CHAMP-8: employment closed"],
  ["engaged", "lost", "approver", "9.8 row 4: said no"],
  ["engaged", "lost", "admin", "9.8 row 4: said no"],
  ["engaged", "lost", "system", "9.8 row 4 / FR-CHAMP-8: employment closed"],
  ["champion", "lost", "approver", "9.8 row 4: said no"],
  ["champion", "lost", "admin", "9.8 row 4: said no"],
  ["champion", "lost", "system", "9.8 row 4 / FR-CHAMP-8: employment closed"],
];

describe("9.8 transitions: allowed moves", () => {
  it.each(ALLOWED)("%s → %s by %s (%s)", (from, to, actor) => {
    expect(canTransition({ from, to, actor })).toEqual({ allowed: true });
  });
});

describe("9.8 transitions: every other from × to × actor is refused with a reason", () => {
  const isAllowed = (from: ChampionStatus, to: ChampionStatus, actor: ChampionActor) =>
    ALLOWED.some(([f, t, a]) => f === from && t === to && a === actor);
  const refused = CHAMPION_STATUSES.flatMap((from) =>
    CHAMPION_STATUSES.flatMap((to) =>
      CHAMPION_ACTORS.filter((actor) => !isAllowed(from, to, actor)).map((actor) => [from, to, actor] as const),
    ),
  );

  it("covers the full matrix", () => {
    expect(refused.length + ALLOWED.length).toBe(4 * 4 * 5);
  });

  it.each(refused)("%s → %s by %s is refused", (from, to, actor) => {
    const result = canTransition({ from, to, actor });
    expect(result.allowed).toBe(false);
    expect(result.reason).toBeTruthy();
  });
});

describe("9.8 transitions: named refusals", () => {
  it.each([
    ["same status is not a transition", "engaged", "engaged", "approver", "no_change"],
    ["nothing leaves Lost (a move creates a new record, journey 6.4)", "lost", "candidate", "admin", /journey 6.4/],
    ["Candidate is only created, never moved into", "engaged", "candidate", "admin", /create_champion/],
    ["a member cannot promote to Champion (suggest only, 4.1)", "engaged", "champion", "member", /approver or admin/],
    ["a webhook cannot promote to Champion", "engaged", "champion", "webhook", /approver or admin/],
    ["an approver cannot set Engaged by hand", "candidate", "engaged", "approver", /activity/],
    ["Champion never steps back to Engaged", "champion", "engaged", "webhook", /Candidate only/],
    ["a member cannot mark Lost", "champion", "lost", "member", /approver or admin/],
    ["a webhook cannot mark Lost", "engaged", "lost", "webhook", /approver or admin/],
  ] as const)("%s", (_c, from, to, actor, reason) => {
    const result = canTransition({ from, to, actor });
    expect(result.allowed).toBe(false);
    expect(result.reason).toMatch(reason);
  });
});

it("vocab sanity: every confidence label is handled", () => {
  expect(CONFIDENCE_LABELS.filter((c) => canCreateCandidate({ proofClaimConfidence: c }).ok)).toEqual(["verified"]);
});
