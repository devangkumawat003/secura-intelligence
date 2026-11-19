import { describe, expect, it } from "vitest";
import { dateInvented, datesDisagree, goldAgencyMatches, passesGate, sameScale, scoreCase, summarise, type ScoredRow } from "./score";

const PAGE = "Launched on June 18, 2026, the DFR program deploys drones. Two DJI Dock 3 units sit in Red Deer. We will add more sites.";
const expected: ScoredRow[] = [
  { question: "stage", field: "stage", value: "deployed", words: "the DFR program deploys drones" },
  { question: "date", field: "date", value: "2026-06-18", words: "Launched on June 18, 2026" },
  { question: "dock", field: "vendor", value: "DJI", words: "Two DJI Dock 3 units" },
];

describe("scoreCase", () => {
  it("counts matches, missed, extra, quotes found, overstated stages and invented dates", () => {
    const proposed: ScoredRow[] = [
      { question: "stage", field: "stage", value: "deployed", words: "the DFR program deploys drones" },
      { question: "dock", field: "vendor", value: "dji", words: "Two DJI Dock 3 units" },
      { question: "dock", field: "site", value: "Calgary", words: "not on the page" },
      { question: "date", field: "date", value: "2026-07-01", words: "Launched on June 18, 2026" },
      { question: "stage", field: "stage", value: "expanded", words: "We will add more sites" },
    ];
    const s = scoreCase("c", expected, proposed, PAGE);
    expect(s).toMatchObject({ expected: 3, proposed: 5, matched: 2, quotesFound: 4, overstated: 1, inventedDates: 1 });
    expect(s.missed.map((m) => m.field)).toEqual(["date"]);
    expect(s.extra).toHaveLength(3);
  });
});

describe("summarise + passesGate", () => {
  it("a clean run passes; invented dates, overstated stages or a lower score fail", () => {
    const clean = summarise([scoreCase("c", expected, expected, PAGE)]);
    expect(clean).toMatchObject({ precision: 1, recall: 1, quotesFound: 1, overstated: 0, inventedDates: 0 });
    expect(passesGate(clean, null).ok).toBe(true);
    const worse = summarise([scoreCase("c", expected, expected.slice(0, 1), PAGE)]);
    expect(passesGate(worse, clean).why.join()).toContain("recall");
    const invented = summarise([scoreCase("c", expected, [...expected, { question: "date", field: "date", value: "2024-01-01", words: "x" }], PAGE)]);
    expect(passesGate(invented, null).why.join()).toContain("invented date");
  });
});

describe("scorer 2 (19 Nov 2026, owner-approved)", () => {
  const exp: ScoredRow[] = [
    { question: "stage", field: "stage", value: "pilot", words: "the DFR pilot program" },
    { question: "date", field: "date", value: "2024-05", words: "dates back to May of 2024" },
  ];
  it("a coarser date that agrees with the gold matches; a finer or different one does not", () => {
    const coarse = scoreCase("c", exp, [{ question: "date", field: "date", value: "2024", words: "dates back to May of 2024" }], PAGE, { scorer: 2 });
    expect(coarse).toMatchObject({ matched: 1, inventedDates: 0 });
    expect(scoreCase("c", exp, [{ question: "date", field: "date", value: "2024", words: "x" }], PAGE, { scorer: 1 })).toMatchObject({ matched: 0, inventedDates: 1 });
    expect(scoreCase("c", exp, [{ question: "date", field: "date", value: "2025", words: "x" }], PAGE, { scorer: 2 })).toMatchObject({ matched: 0, inventedDates: 1 });
    expect(scoreCase("c", [{ question: "date", field: "date", value: "2024", words: "x" }], [{ question: "date", field: "date", value: "2024-05", words: "x" }], PAGE, { scorer: 2 }).inventedDates).toBe(1);
  });
  it("overstated counts only dock / DFR-scope stages, never general drone use", () => {
    const drones: ScoredRow = { question: "stage", field: "stage", value: "deployed", words: "Seit 2021 nutzt sie Drohnen" };
    const dock: ScoredRow = { question: "stage", field: "stage", value: "deployed", words: "Two DJI Dock 3 units sit on the roof" };
    expect(scoreCase("c", exp, [drones], PAGE, { scorer: 1 }).overstated).toBe(1);
    expect(scoreCase("c", exp, [drones], PAGE, { scorer: 2 }).overstated).toBe(0);
    expect(scoreCase("c", exp, [dock], PAGE, { scorer: 2 }).overstated).toBe(1);
  });
  it("counts rows a person rejected that the reader proposes again", () => {
    const bad: ScoredRow = { question: "dock", field: "vendor", value: "Skydio", words: "a Skydio drone" };
    expect(scoreCase("c", exp, [bad], PAGE, { scorer: 2, mustNot: [bad] }).rejectedProposed).toBe(1);
  });
  it("records the scorer and test set, and the gate never compares different ones", () => {
    const a = summarise([scoreCase("c", expected, expected, PAGE, { scorer: 2 })], { scorer: 2, goldVersion: 2 });
    expect(a).toMatchObject({ scorer: 2, goldVersion: 2 });
    const old = summarise([scoreCase("c", expected, expected, PAGE)]);
    expect(sameScale(a, old)).toBe(false);
    expect(passesGate(a, old).why.join()).toContain("re-score the live version");
    expect(passesGate(a, a).ok).toBe(true);
  });
});

describe("goldAgencyMatches", () => {
  const gold = { name: "Politiet (Norwegian Police Service)", aliases: ["norsk politi"] };
  it.each([
    [{ name: "Politiet" }, true],
    [{ name: "Politiet", nameEnglish: "Norwegian Police Service" }, true],
    [{ name: "Norsk politi" }, true],
    [{ name: "Oslo politidistrikt", nameEnglish: "Oslo Police District" }, false],
    [{ name: "Politidirektoratet" }, false],
  ])("%j → %s", (agency, ok) => {
    expect(goldAgencyMatches(agency, gold)).toBe(ok);
  });
});

describe("scorer 3 (19 Nov 2026, owner-approved)", () => {
  const page = "This endeavour dates back to May of 2024 when the Red Deer RCMP joined. Launched on June 18, 2026, the program grew.";
  const gold: ScoredRow[] = [{ question: "date", field: "date", value: "2024-05", words: "This endeavour dates back to May of 2024" }];
  it("a correct stated date not in the gold rows is an extra row, not an invented date", () => {
    const s = scoreCase("c", gold, [{ question: "date", field: "date", value: "2026-06-18", words: "Launched on June 18, 2026" }], page, { scorer: 3 });
    expect(s).toMatchObject({ matched: 0, inventedDates: 0 });
    expect(s.extra).toHaveLength(1);
    expect(scoreCase("c", gold, [{ question: "date", field: "date", value: "2026-06-18", words: "Launched on June 18, 2026" }], page, { scorer: 2 }).inventedDates).toBe(1);
  });
  it("a date its words do not state, or one that contradicts the gold date of the same words, is invented", () => {
    expect(scoreCase("c", gold, [{ question: "date", field: "date", value: "2026-07-01", words: "Launched on June 18, 2026" }], page, { scorer: 3 }).inventedDates).toBe(1);
    expect(scoreCase("c", gold, [{ question: "date", field: "date", value: "2024-06", words: "dates back to May of 2024 when the Red Deer RCMP joined" }], page, { scorer: 3 }).inventedDates).toBe(1);
    expect(datesDisagree("2024", "2024-05")).toBe(false);
    expect(datesDisagree("2024-05", "2024-06-01")).toBe(true);
    expect(dateInvented({ question: "date", field: "date", value: "2024-05", words: "May of 2024" }, gold)).toBe(false);
  });
  it("quotes found uses the app's quote check (curly quotes, hyphenation and spacing as on the page)", () => {
    const text = "He said “we will fly” and the drone-\nin-a-box was installed.";
    const row: ScoredRow = { question: "stage", field: "stage", value: "deployed", words: 'the drone-in-a-box was installed' };
    expect(scoreCase("c", [], [row], text, { scorer: 3 }).quotesFound).toBe(1);
  });
});
