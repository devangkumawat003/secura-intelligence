import { describe, expect, it } from "vitest";
import { passesGate, scoreCase, summarise, type ScoredRow } from "./score";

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
