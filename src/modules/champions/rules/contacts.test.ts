import { describe, expect, it } from "vitest";
import {
  contactsCsv,
  contactStatusLine,
  contactStatusWord,
  countContactViews,
  parseStatusFilter,
  roleLastConfirmedWord,
  safeSearch,
} from "./contacts";

describe("9.6 contact status words", () => {
  it.each([
    ["champion", "Champion"],
    ["decision_maker", "Decision maker"],
    ["drone_advocate", "Drone advocate"],
    ["not_relevant", "Not relevant"],
    [null, "Not checked yet"],
  ] as const)("%s → %s", (status, word) => {
    expect(contactStatusWord(status)).toBe(word);
  });
});

describe("Role last confirmed", () => {
  it.each([
    ["2026-09-14T10:00:00Z", "Sep 2026"],
    ["2025-01-01", "Jan 2025"],
    [null, "Not dated"],
    ["garbage", "Not dated"],
  ] as const)("%s → %s", (iso, word) => {
    expect(roleLastConfirmedWord(iso)).toBe(word);
  });
});

describe("status filter", () => {
  it.each([
    ["champion", "champion"],
    ["none", "none"],
    ["lost", ""],
    ["", ""],
  ] as const)("%s → %s", (v, out) => {
    expect(parseStatusFilter(v)).toBe(out);
  });
});

describe("quick view counts", () => {
  it("counts Tier 1–2, Champions, Decision makers and All", () => {
    expect(
      countContactViews([
        { contactStatus: "champion", tier: 1 },
        { contactStatus: "decision_maker", tier: 3 },
        { contactStatus: null, tier: 2 },
        { contactStatus: "not_relevant", tier: null },
      ]),
    ).toEqual({ tier12: 2, champions: 1, decision_makers: 1, all: 4 });
  });

  it("counts grouped rows by their n, the same as one row each (S-local-95)", () => {
    const rows = [
      { contactStatus: "champion" as const, tier: 1 },
      { contactStatus: "champion" as const, tier: 1 },
      { contactStatus: "decision_maker" as const, tier: 3 },
      { contactStatus: null, tier: 2 },
      { contactStatus: null, tier: 2 },
      { contactStatus: null, tier: 2 },
    ];
    const grouped = [
      { contactStatus: "champion" as const, tier: 1, n: 2 },
      { contactStatus: "decision_maker" as const, tier: 3, n: 1 },
      { contactStatus: null, tier: 2, n: 3 },
    ];
    expect(countContactViews(grouped)).toEqual(countContactViews(rows));
    expect(countContactViews(grouped)).toEqual({ tier12: 5, champions: 2, decision_makers: 1, all: 6 });
    expect(countContactViews([])).toEqual({ tier12: 0, champions: 0, decision_makers: 0, all: 0 });
  });
});

describe("status line (board V7_Contact)", () => {
  it.each([
    [{ status: null, origin: null, aiProposed: "decision_maker", emailState: "not_found", former: false }, "Decision maker, AI suggestion. No email or phone yet"],
    [{ status: "champion", origin: "manual", aiProposed: null, emailState: "verified", former: false }, "Champion"],
    [{ status: null, origin: null, aiProposed: null, emailState: "unverified", former: true }, "Not checked yet, Former"],
  ] as const)("%o", (input, line) => {
    expect(contactStatusLine(input)).toBe(line);
  });
});

describe("safe search", () => {
  it("drops PostgREST syntax characters", () => {
    expect(safeSearch("  Ronge,(or)%* ")).toBe("Ronge or");
    expect(safeSearch("Jørgen Lunde-Ronge")).toBe("Jørgen Lunde-Ronge");
  });
});

describe("CSV export", () => {
  it("quotes cells with commas and quotes", () => {
    const csv = contactsCsv([{ name: 'A "B"', title: "Head, drones", account: "X", status: "Champion", email: "Verified", roleLastConfirmed: "Sep 2026", whereToMeet: "No event known" }]);
    expect(csv.split("\n")[1]).toBe('"A ""B""","Head, drones",X,Champion,Verified,Sep 2026,No event known');
  });
});
