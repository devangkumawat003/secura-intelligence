import { describe, expect, it } from "vitest";
import type { AnswerSet } from "./answer-schema";
import { decideDockCount, normaliseDockCounts, readCount } from "./dock-counts";

// Regression cases of Dock Radar 2.0's tests/test_dock_counts.py (owner rule, 12 Nov 2026).
const ORLANDO =
  "Nine rooftop docks hold drones in pre-positioned standby across the city, each with weatherproofing, automated charging, " +
  "and dispatch integration with the OPD computer-aided dispatch system. Eleven aircraft, nine docks, autonomous flight, " +
  "sub-three-minute response target, 5 lb-class platforms. The full nine-dock network is the scaling answer.";
const CINCI =
  "In July 2025, the department launched its first phase of dock-based DFR, deploying nine drones across approximately 40% " +
  "of the city. By March 2026, Cincinnati had expanded to 25 drones covering roughly 90% of the jurisdiction.";
const JPSO = "The Louisiana agency began its DFR program in November 2025 and has expanded to 26 dock-based drones.";
const LAKE_NONA =
  "The City Council is scheduled to consider a license agreement Monday that would allow the Orlando Police Department to " +
  "install two drone docking stations on the roof of a certain office building.";

describe("decideDockCount (dock-count rule)", () => {
  const rows: [string, string, number | null, number | null, string][] = [
    ["Orlando: an explicit dock count beats the drone count", ORLANDO, 9, 11, "stated_dock_count"],
    ["Cincinnati: dock-based, drones = docks (the later, larger number)", CINCI, 25, 25, "dock_based_drones"],
    ["Jefferson Parish: dock-based drones", JPSO, 26, 26, "dock_based_drones"],
    ["docking locations count one dock each", "Three docking locations — the Bellingham Police Station, the Pacific Street Operations Center and Bellis Fair mall — are intended to provide coverage across the city.", 3, null, "stated_dock_count"],
    ["drones with no dock words stay unknown", "The sheriff bought 12 drones for patrol officers to carry in their cars.", null, 12, "none"],
    ["planned docks are not installed", LAKE_NONA, null, null, "none"],
    ["a model number is not a count", "The force flies a DJI Dock 3 with a Matrice 4TD from the station roof.", null, null, "none"],
    ["a year is not a count", "Since 2024 docks have been tested.", null, null, "none"],
    ["loading docks are not drone docks", "The warehouse has 12 loading docks.", null, null, "none"],
    ["units after a model name still count", "The city now runs 2 DJI Dock 3 units on two rooftops.", 2, null, "stated_dock_count"],
    ["German number word", "Die Stadt betreibt zwei Docks am Hafen.", 2, null, "stated_dock_count"],
    ["French number word with a dock word", "La zone de police a reçu le feu vert pour le déploiement de trois systèmes drone-in-a-box.", 3, null, "stated_dock_count"],
    ["English 'to' is never the Norwegian two", "Officers were given access to docks at the harbour station.", null, null, "none"],
    ["'to' before a number never swallows it", "Cincinnati had expanded to 25 drones", null, 25, "none"],
    ["Norwegian two docks", "Politiet har to dokker på taket i Bodø.", 2, null, "stated_dock_count"],
    ["future words in Norwegian", "Politiet skal kjøpe fire dokker neste år.", null, null, "none"],
  ];
  it.each(rows)("%s", (_n, text, docks, drones, basis) => {
    const d = decideDockCount(text);
    expect(d.docks).toBe(docks);
    expect(d.drones).toBe(drones);
    expect(d.basis).toBe(basis);
  });

  it("keeps a count already read when the words state none", () => expect(decideDockCount("Drones launch from permanent docking stations.", 4)).toMatchObject({ docks: 4, basis: "as_read" }));
  it("the quote is the sentence that states the count", () => expect(decideDockCount(ORLANDO).quote).toBe("Nine rooftop docks hold drones in pre-positioned standby across the city, each with weatherproofing, automated charging, and dispatch integration with the OPD computer-aided dispatch system."));
});

describe("readCount", () => {
  it.each([
    ["9", 9],
    ["nine", 9],
    ["Eleven", 11],
    ["twenty-five", 25],
    ["a dozen", 12],
    ["neun", 9],
    ["drei", 3],
    ["to", null],
  ] as const)("%s → %s", (w, n) => expect(readCount(w)).toBe(n));
});

const URL = "https://example.org/news/a";
const set = (answers: AnswerSet["answers"]): AnswerSet => ({
  account: { name: "Orlando Police Department", country: "US", nameWords: "Orlando Police Department", sourceUrl: URL },
  pages: [],
  people: [],
  answers,
  notStated: [],
});

describe("normaliseDockCounts (one agency's answers)", () => {
  it("replaces a drone count read as the dock count, with the sentence that states the docks", () => {
    const { set: out, changes } = normaliseDockCounts(
      set([
        { question: "dock", field: "count", value: 11, words: "Eleven aircraft, nine docks, autonomous flight, sub-three-minute response target, 5 lb-class platforms.", sourceUrl: URL, group: "g1", wordsEnglish: "x" },
        { question: "dock", field: "vendor", value: "Skydio", words: "Nine rooftop docks hold drones", sourceUrl: URL, group: "g1" },
      ]),
    );
    expect(out.answers[0]).toMatchObject({ value: 9, words: "Eleven aircraft, nine docks, autonomous flight, sub-three-minute response target, 5 lb-class platforms.", wordsEnglish: undefined });
    expect(changes).toEqual([{ group: "g1", from: 11, to: 9, basis: "stated_dock_count", words: "Eleven aircraft, nine docks, autonomous flight, sub-three-minute response target, 5 lb-class platforms." }]);
  });

  it("adds the count to a dock fact whose words state it", () => {
    const { set: out } = normaliseDockCounts(
      set([
        { question: "dock", field: "vendor", value: "Skydio", words: "has expanded to 26 dock-based drones from Skydio", sourceUrl: URL, group: "g1" },
        { question: "stage", field: "stage", value: "expanded", words: "has expanded to 26 dock-based drones from Skydio", sourceUrl: URL, group: "g1" },
      ]),
    );
    expect(out.answers).toHaveLength(3);
    expect(out.answers[2]).toEqual({ question: "dock", field: "count", value: 26, words: "has expanded to 26 dock-based drones from Skydio", sourceUrl: URL, group: "g1" });
  });

  it("gives an ungrouped dock row a group for its new count", () => {
    const { set: out } = normaliseDockCounts(set([{ question: "dock", field: "vendor", value: "DJI", words: "Politiet har to DJI dokker i Bodø.", sourceUrl: URL }]));
    expect(out.answers[0]?.group).toBe("dock-1");
    expect(out.answers[1]).toMatchObject({ field: "count", value: 2, group: "dock-1" });
  });

  it("leaves intent and procurement facts as read", () => {
    const rows: AnswerSet["answers"] = [
      { question: "dock", field: "count", value: 11, words: "Eleven aircraft, nine docks.", sourceUrl: URL, group: "g1" },
      { question: "stage", field: "stage", value: "procurement", words: "Eleven aircraft, nine docks.", sourceUrl: URL, group: "g1" },
    ];
    const { set: out, changes } = normaliseDockCounts(set(rows));
    expect(out.answers).toEqual(rows);
    expect(changes).toEqual([]);
  });

  it("never takes a count from another agency's words (only this set's own rows)", () => {
    const { changes } = normaliseDockCounts(set([{ question: "dock", field: "vendor", value: "DJI", words: "a DJI Dock 2 on the roof", sourceUrl: URL, group: "g1" }]));
    expect(changes).toEqual([]);
  });

  it("does not change the input set", () => {
    const input = set([{ question: "dock", field: "count", value: 11, words: "Eleven aircraft, nine docks.", sourceUrl: URL, group: "g1" }]);
    normaliseDockCounts(input);
    expect(input.answers[0]?.value).toBe(11);
  });
});
