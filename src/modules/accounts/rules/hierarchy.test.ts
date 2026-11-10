import { describe, expect, it } from "vitest";
import { groupMatches, matchedUnits, rootOf } from "./hierarchy";

const tree = new Map<string, string | null>([
  ["nrw", null],
  ["koeln", "nrw"],
  ["koeln-west", "koeln"],
  ["duesseldorf", "nrw"],
  ["solo", null],
  ["a", "b"],
  ["b", "a"],
  ["orphan", "gone"],
]);

describe("account hierarchy (S-local-19)", () => {
  it.each([
    ["nrw", "nrw"],
    ["koeln", "nrw"],
    ["koeln-west", "nrw"],
    ["solo", "solo"],
    ["orphan", "orphan"],
  ])("rootOf %s → %s", (id, want) => {
    expect(rootOf(id, tree)).toBe(want);
  });
  it("a cycle stops instead of looping", () => {
    expect(["a", "b"]).toContain(rootOf("a", tree));
  });
  it("matches group under their top-level account", () => {
    const g = groupMatches(["koeln-west", "duesseldorf", "solo", "nrw"], tree);
    expect(g.rootIds.sort()).toEqual(["nrw", "solo"]);
    expect(matchedUnits("nrw", g.matchedByRoot)).toBe(2);
    expect(matchedUnits("solo", g.matchedByRoot)).toBe(0);
  });
});
