import { describe, expect, it } from "vitest";
import { BID_STAGES, canMove, isClosed, isInWork, needsCloser, needsReason } from "./stage";

describe("bid stages (S-local-21): forward only, people decide", () => {
  it.each([
    ["undecided", "bid", true],
    ["undecided", "no_bid", true],
    ["undecided", "submitted", false],
    ["bid", "preparing", true],
    ["bid", "submitted", true],
    ["preparing", "submitted", true],
    ["preparing", "bid", false],
    ["submitted", "won", true],
    ["submitted", "lost", true],
    ["submitted", "preparing", false],
    ["bid", "withdrawn", true],
    ["undecided", "withdrawn", false],
    ["no_bid", "bid", false],
    ["won", "lost", false],
  ] as const)("%s → %s: %s", (from, to, ok) => {
    expect(canMove(from, to)).toBe(ok);
  });
  it("a reason for No bid, Lost and Withdrawn; an approver closes Won, Lost and Withdrawn", () => {
    expect(BID_STAGES.filter(needsReason)).toEqual(["no_bid", "lost", "withdrawn"]);
    expect(BID_STAGES.filter(needsCloser)).toEqual(["won", "lost", "withdrawn"]);
  });
  it("closed and in-work stages", () => {
    expect(BID_STAGES.filter(isClosed)).toEqual(["no_bid", "won", "lost", "withdrawn"]);
    expect(BID_STAGES.filter(isInWork)).toEqual(["undecided", "bid", "preparing"]);
  });
});
