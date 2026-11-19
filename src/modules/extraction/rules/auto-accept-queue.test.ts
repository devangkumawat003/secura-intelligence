import { describe, expect, it } from "vitest";
import { isFresh, rotationOrder, type QueueCandidate } from "./auto-accept-queue";

const d = (day: number) => new Date(Date.UTC(2026, 10, day)).toISOString();
const c = (id: string, oldest: number, newest: number, looked: number | null = null, seen: number | null = null): QueueCandidate => ({
  id,
  oldestOpenAt: d(oldest),
  newestOpenAt: d(newest),
  lookedAt: looked === null ? null : d(looked),
  newestSeenAt: seen === null ? null : d(seen),
});

describe("isFresh (not looked at since its newest open suggestion)", () => {
  it.each<[string, QueueCandidate, boolean]>([
    ["never looked at", c("a", 1, 5), true],
    ["looked at, nothing newer since", c("a", 1, 5, 10, 5), false],
    ["looked at, a newer suggestion since", c("a", 1, 12, 10, 5), true],
    ["looked at, the newest it saw is unknown", c("a", 1, 5, 10, null), true],
  ])("%s", (_n, cand, expected) => {
    expect(isFresh(cand)).toBe(expected);
  });
});

describe("rotationOrder (S-local-89: each run moves on; an account it could not act on goes to the back)", () => {
  it.each<[string, QueueCandidate[], number, string[], string[]]>([
    ["never looked at: oldest open suggestion first (the old order)", [c("b", 3, 9), c("a", 1, 9), c("c", 2, 9)], 3, [], ["a", "c", "b"]],
    ["looked at with nothing new goes behind every fresh one", [c("a", 1, 5, 10, 5), c("b", 3, 9), c("c", 2, 9)], 3, [], ["c", "b", "a"]],
    ["a newer suggestion brings it back to the front", [c("a", 1, 12, 10, 5), c("b", 3, 9)], 2, [], ["a", "b"]],
    ["the stale ones: longest since looked at first", [c("a", 1, 5, 11, 5), c("b", 2, 5, 10, 5), c("c", 3, 5, 12, 5)], 3, [], ["b", "a", "c"]],
    ["the limit cuts the list", [c("a", 1, 9), c("b", 2, 9), c("c", 3, 9)], 2, [], ["a", "b"]],
    ["accounts a name was just linked to come first, once", [c("a", 1, 9), c("b", 2, 9)], 3, ["b", "x"], ["b", "x", "a"]],
    ["ties broken by id", [c("b", 1, 9), c("a", 1, 9)], 2, [], ["a", "b"]],
    ["nothing to look at", [], 25, [], []],
  ])("%s", (_n, cands, limit, first, expected) => {
    expect(rotationOrder(cands, limit, first)).toEqual(expected);
  });

  it("five runs of 2 over 5 accounts the job cannot act on: every account is reached, then the rotation repeats", () => {
    let cands = ["a", "b", "c", "d", "e"].map((id, i) => c(id, i + 1, 9));
    const seen: string[][] = [];
    for (let run = 0; run < 5; run++) {
      const ids = rotationOrder(cands, 2);
      seen.push(ids);
      // The run looks at them, accepts nothing, and records the look (day 10 + run).
      cands = cands.map((x) => (ids.includes(x.id) ? { ...x, lookedAt: d(10 + run), newestSeenAt: x.newestOpenAt } : x));
    }
    expect(seen).toEqual([["a", "b"], ["c", "d"], ["e", "a"], ["b", "c"], ["d", "a"]]);
  });
});
