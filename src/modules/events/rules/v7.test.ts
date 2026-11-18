import { describe, expect, it } from "vitest";
import { goNoGoText, isPastEdition, isUpcomingEdition, latestPast, money, nextUpcoming, outcomeState, previousEdition, returningContacts, type EditionLike } from "./v7";

const ed = (id: string, over: Partial<EditionLike> = {}): EditionLike => ({ id, status: "expected", startDate: null, endDate: null, year: null, ...over });
const TODAY = "2026-11-10";
const WORDS = {
  decision: { undecided: "Not decided", go: "Go", maybe: "Maybe", no_go: "No-Go" },
  kind: { visit: "Visit only", exhibit: "Exhibit (stand)", talk: "Give a talk", sponsor: "Sponsor", not_attending: "Not attending" },
} as const;

describe("past and upcoming editions", () => {
  it.each([
    ["status past", ed("a", { status: "past", startDate: "2030-01-01" }), true, false],
    ["ended yesterday", ed("b", { status: "confirmed", startDate: "2026-11-08", endDate: "2026-11-09" }), true, false],
    ["ends today", ed("c", { status: "confirmed", startDate: "2026-11-08", endDate: "2026-11-10" }), false, true],
    ["expected next year, no date", ed("d", { year: 2027 }), false, true],
    ["expected last year, no date", ed("e", { year: 2025 }), true, false],
    ["no date, no year", ed("f"), false, true],
    ["cancelled future", ed("g", { status: "cancelled", startDate: "2027-01-01" }), false, false],
  ])("%s", (_name, e, past, upcoming) => {
    expect(isPastEdition(e, TODAY)).toBe(past);
    expect(isUpcomingEdition(e, TODAY)).toBe(upcoming);
  });

  it("picks the latest past, the next upcoming and the previous edition", () => {
    const list = [ed("2024", { status: "past", startDate: "2024-04-20" }), ed("2026", { status: "past", startDate: "2026-04-28" }), ed("2028", { status: "confirmed", startDate: "2028-04-25" }), ed("2030", { year: 2030 })];
    expect(latestPast(list, TODAY)?.id).toBe("2026");
    expect(nextUpcoming(list, TODAY)?.id).toBe("2028");
    expect(previousEdition(list, list[2] as EditionLike)?.id).toBe("2026");
    expect(previousEdition(list, list[0] as EditionLike)).toBeNull();
  });
});

describe("Go/No-Go cell", () => {
  it.each([
    [null, null, "Not decided"],
    ["undecided", "visit", "Not decided"],
    ["go", "exhibit", "Go: Exhibit (stand)"],
    ["go", null, "Go"],
    ["no_go", "not_attending", "No-Go"],
    ["maybe", null, "Maybe"], // S-local-60
  ] as const)("%s / %s → %s", (d, k, text) => expect(goNoGoText(d, k, WORDS)).toBe(text));
});

describe("Event ROI state (V7_EditionOutcome)", () => {
  it.each([
    [null, null, true, "undecided"],
    ["undecided", null, true, "undecided"],
    ["maybe", null, true, "undecided"], // S-local-60: Maybe is not a decision to take part
    ["no_go", "not_attending", true, "no_go"],
    ["go", "not_attending", true, "no_go"],
    ["go", "exhibit", false, "before"],
    ["go", "talk", true, "measured"],
  ] as const)("%s / %s / over=%s → %s", (decision, kind, eventOver, state) => expect(outcomeState({ decision, kind, eventOver })).toBe(state));
});

describe("returning contacts", () => {
  it("counts people at two or more distinct editions", () => {
    const rows = [
      { personId: "p1", editionId: "e1" },
      { personId: "p1", editionId: "e1" },
      { personId: "p2", editionId: "e1" },
      { personId: "p2", editionId: "e2" },
      { personId: "p3", editionId: "e1" },
      { personId: "p3", editionId: "e2" },
      { personId: "p3", editionId: "e3" },
    ];
    expect(returningContacts(rows)).toEqual([{ personId: "p3", editions: 3 }, { personId: "p2", editions: 2 }]);
  });
});

describe("money", () => {
  it("formats a budget", () => {
    expect(money(12000, "EUR")).toBe("12,000 EUR");
    expect(money(null, "EUR")).toBeNull();
    expect(money(0, null)).toBe("0");
  });
});
