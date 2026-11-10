import { describe, expect, it } from "vitest";
import { bidStats, type BidStatInput } from "./stats";

const NOW = new Date("2026-11-01T10:00:00Z");
const b = (over: Partial<BidStatInput>): BidStatInput => ({ stage: "undecided", bidder: null, country: "NO", reason: null, submissionDeadline: null, ...over });

describe("bid stats: win rate, loss reasons, due soon", () => {
  it("counts results only from Won and Lost", () => {
    const s = bidStats(
      [
        b({ stage: "won", bidder: "secura" }),
        b({ stage: "lost", bidder: "partner", reason: "price", country: "SE" }),
        b({ stage: "lost", bidder: "secura", reason: "price" }),
        b({ stage: "lost", bidder: "secura", reason: "no_dji_option" }),
        b({ stage: "no_bid", reason: "not_a_fit" }),
        b({ stage: "withdrawn", reason: "too_short" }),
        b({ stage: "undecided" }),
      ],
      NOW,
    );
    expect(s).toMatchObject({ decided: 6, won: 1, lost: 3, winRate: 0.25 });
    expect(s.byBidder).toEqual([
      { bidder: "secura", won: 1, lost: 2 },
      { bidder: "partner", won: 0, lost: 1 },
    ]);
    expect(s.byCountry[0]).toEqual({ country: "NO", won: 1, lost: 2 });
    expect(s.lossReasons).toEqual([
      { reason: "price", count: 2 },
      { reason: "no_dji_option", count: 1 },
    ]);
  });
  it("no result yet → no win rate", () => {
    expect(bidStats([b({})], NOW).winRate).toBeNull();
  });
  it.each([
    ["in work, due in 10 days", { stage: "preparing", submissionDeadline: "2026-11-11T12:00:00Z" }, 1],
    ["in work, due in 20 days", { stage: "bid", submissionDeadline: "2026-11-21T12:00:00Z" }, 0],
    ["in work, deadline passed", { stage: "bid", submissionDeadline: "2026-10-30T12:00:00Z" }, 0],
    ["submitted, due in 2 days", { stage: "submitted", submissionDeadline: "2026-11-03T12:00:00Z" }, 0],
  ] as const)("%s → due soon %i", (_n, over, n) => {
    expect(bidStats([b(over)], NOW).dueSoon).toBe(n);
  });
});
