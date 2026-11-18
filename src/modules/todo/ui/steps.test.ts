import { describe, expect, it } from "vitest";
import {
  allItemsOpen,
  parseShow,
  rankReviewQueue,
  stepLimit,
  stepMode,
  stepVisible,
  todoTotal,
  TODO_FULL_LIMIT,
  TODO_PREVIEW_LIMIT,
  TODO_SECTIONS,
  TODO_STEPS,
  type ReviewQueueRow,
} from "./steps";

const zero = { review: 0, unread: 0, resolve: 0, signals: 0, cameBack: 0, inbox: 0, tenders: 0, accountsPendingAuto: 0 };

describe("todo sections and steps", () => {
  it("parses ?show", () => {
    expect(parseShow("match")).toBe("match");
    expect(parseShow(["check", "read"])).toBe("check");
    expect(parseShow("came-back")).toBe("came-back");
    expect(parseShow("agencies")).toBe("agencies");
    expect(parseShow("new-agencies")).toBe("new-agencies");
    expect(parseShow("unassigned")).toBe("unassigned");
    expect(parseShow("all")).toBe("all");
    expect(parseShow("everything")).toBeNull();
    expect(parseShow(undefined)).toBeNull();
  });

  it("puts the agencies first and keeps the old steps under All items", () => {
    expect(TODO_SECTIONS.map((s) => s.id)).toEqual(["agencies", "new-agencies", "unassigned", "came-back"]);
    expect(TODO_STEPS.map((s) => s.id)).toEqual(["read", "match", "check"]);
  });

  it("opens All items only when asked", () => {
    expect(allItemsOpen(null)).toBe(false);
    expect(allItemsOpen("agencies")).toBe(false);
    expect(allItemsOpen("all")).toBe(true);
    expect(allItemsOpen("read")).toBe(true);
    expect(allItemsOpen("check")).toBe(true);
  });

  it("expands one section and leaves the others as previews", () => {
    expect(stepMode("agencies", null)).toBe("preview");
    expect(stepMode("agencies", "agencies")).toBe("all");
    expect(stepMode("unassigned", "agencies")).toBe("preview");
    expect(stepLimit("all")).toBe(TODO_FULL_LIMIT);
    expect(stepLimit("preview")).toBe(TODO_PREVIEW_LIMIT);
  });

  it("inside All items: whole → previews; one step → that one in full, others collapsed", () => {
    expect(stepMode("read", "all")).toBe("preview");
    expect(stepMode("read", "read")).toBe("all");
    expect(stepMode("match", "read")).toBe("collapsed");
    expect(stepMode("match", null)).toBe("collapsed");
  });

  it("totals agency answers, the three queues and what came back", () => {
    expect(todoTotal({ review: 5, unread: 2, resolve: 3, signals: 4, cameBack: 1, inbox: 0, tenders: 0, accountsPendingAuto: 0 })).toBe(15);
    expect(todoTotal(zero)).toBe(0);
  });

  it("shows Came back only when something waits", () => {
    const cameBack = TODO_SECTIONS.find((s) => s.id === "came-back");
    if (!cameBack) throw new Error("missing section");
    expect(stepVisible(cameBack, zero)).toBe(false);
    expect(stepVisible(cameBack, { ...zero, cameBack: 2, inbox: 0 })).toBe(true);
    for (const s of TODO_SECTIONS.filter((x) => x.id !== "came-back")) expect(stepVisible(s, zero)).toBe(true);
  });
});

describe("agencies with changes ranking", () => {
  const row = (name: string, lead: number, flagged: number, oldestAt: string): ReviewQueueRow => ({
    accountId: name,
    name,
    country: null,
    openAnswers: lead + flagged + 1,
    leadAnswers: lead,
    flaggedAnswers: flagged,
    oldestAt,
  });

  it.each([
    ["could change the lead beats flagged", [row("A", 0, 5, "2026-01-01"), row("B", 1, 0, "2026-09-01")], ["B", "A"]],
    ["then more flagged first", [row("A", 1, 0, "2026-01-01"), row("B", 1, 2, "2026-09-01")], ["B", "A"]],
    ["then oldest first", [row("A", 0, 0, "2026-09-01"), row("B", 0, 0, "2026-01-01")], ["B", "A"]],
    ["then by name", [row("B", 0, 0, "2026-01-01"), row("A", 0, 0, "2026-01-01")], ["A", "B"]],
  ])("%s", (_label, rows, expected) => {
    expect(rankReviewQueue(rows).map((r) => r.name)).toEqual(expected);
  });
});
