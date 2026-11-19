import { describe, expect, it } from "vitest";
import { reviewBadge, reviewCountLines, reviewCountSentence, reviewWaitingTotal, type ReviewTabCounts } from "./review-count-lines";

const zero: ReviewTabCounts = { suggestions: 0, auto: 0, match: 0, errors: 0, cameBack: 0, events: 0 };
const be: ReviewTabCounts = { suggestions: 117, auto: 2, match: 301, errors: 28, cameBack: 0, events: 82 };

describe("review counts (S-local-80)", () => {
  it("badge = sum of the tab counts", () => {
    expect(reviewWaitingTotal(be)).toBe(117 + 2 + 301 + 28 + 0 + 82);
    expect(reviewWaitingTotal(zero)).toBe(0);
  });

  it("one line per tab with something pending, each in its own unit, in tab order", () => {
    expect(reviewCountLines(be).map((l) => l.text)).toEqual([
      "117 accounts with AI suggestions",
      "2 accounts with items added automatically",
      "301 names to match",
      "28 unreadable pages",
      "82 speakers, attendees and exhibitors pending review",
    ]);
    expect(reviewCountLines(be).map((l) => l.href)).toEqual(["/review", "/review?tab=auto", "/review?tab=match", "/review?tab=errors", "/review?tab=events"]);
    expect(reviewCountLines({ ...zero, suggestions: 1, cameBack: 1 }).map((l) => l.text)).toEqual(["1 account with AI suggestions", "1 blocked item came back"]);
  });

  it("sentence", () => {
    expect(reviewCountSentence(zero)).toBe("Nothing pending review.");
    expect(reviewCountSentence({ ...zero, suggestions: 1422, match: 4107 })).toBe("1,422 accounts with AI suggestions and 4,107 names to match.");
  });

  it("a failed count is an error on the badge, never 0", () => {
    expect(reviewBadge({ ok: false, country: "BE", message: "x" }).value).toBe("error");
    const ok = reviewBadge({ ok: true, country: "BE", tabs: be, suggestions: 1602, countedAt: "" });
    expect(ok.value).toBe(530);
    expect(ok.label.startsWith("pending review: 117 accounts with AI suggestions")).toBe(true);
  });
});
