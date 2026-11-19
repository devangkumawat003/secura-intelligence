import { describe, expect, it } from "vitest";
import type { AnswerRow } from "./answer-schema";
import { dockProblems } from "./dock-identity";

const U = "https://example.org/p";
const r = (field: string, value: string | number, words: string, group: string | null = "g1"): AnswerRow =>
  ({ question: "dock", field, value, words, sourceUrl: U, group }) as AnswerRow;
const verdicts = (rows: AnswerRow[]) => dockProblems(rows).map((p) => (p ? "refused" : "kept"));

// The mistake types measured on 18 Nov 2026 (2,315 dock suggestions), as made-up rows.
describe("dock-identity: a dock fact must be about a dock", () => {
  it.each<[string, AnswerRow[], string[]]>([
    ["normal day: DJI Dock 3 named, maker + model + count + site all kept",
      [r("vendor", "DJI", "two DJI Dock 3 units"), r("model", "DJI Dock 3", "two DJI Dock 3 units"), r("count", 2, "two DJI Dock 3 units"), r("site", "Noord", "on the roof of the Noord station")], ["kept", "kept", "kept", "kept"]],
    ["DJI Dock 4 is a dock", [r("vendor", "DJI", "the zone installed a DJI Dock 4"), r("model", "DJI Dock 4", "the zone installed a DJI Dock 4")], ["kept", "kept"]],
    // Owner, 19 Nov 2026: "don't treat dock aircraft as docks".
    ["an aircraft alone is not a dock: Matrice 5TD", [r("vendor", "DJI", "flies a DJI Matrice 5TD"), r("model", "Matrice 5TD", "flies a DJI Matrice 5TD")], ["refused", "refused"]],
    ["an aircraft alone is not a dock: M3TD count", [r("count", 2, "two Matrice 3TD drones were bought")], ["refused"]],
    ["an aircraft alone is not a dock: M4TD (also sold without a dock)", [r("vendor", "DJI", "the police bought DJI Matrice 4TD aircraft")], ["refused"]],
    ["aircraft + dock word → a dock, maker DJI, aircraft as the model", [r("vendor", "DJI", "the Matrice 3TD flies from a docking station on the roof"), r("model", "Matrice 3TD", "the Matrice 3TD flies from a docking station on the roof")], ["kept", "kept"]],
    ["aircraft + drone-in-a-box (Dutch) → a dock", [r("vendor", "DJI", "een drone-in-a-box met de DJI M4TD")], ["kept"]],
    ["drone-in-a-box words with no maker: kept", [r("vendor", "Unknown", "three drone-in-a-box stations"), r("count", 3, "three drone-in-a-box stations")], ["kept", "kept"]],
    ["drone count given as a dock count (466 such)", [r("count", 2, "The zone has bought two drones.")], ["refused"]],
    ["hand-flown DJI drone given as the dock model (305 such)", [r("vendor", "DJI", "the team flies a DJI Mavic 3T"), r("model", "Mavic 3T", "the team flies a DJI Mavic 3T")], ["refused", "refused"]],
    ["maker DJI with no dock in the words (229 such)", [r("vendor", "DJI", "the police use DJI drones")], ["refused"]],
    ["another aircraft as the model", [r("model", "CAMCOPTER S-100", "The CAMCOPTER S-100 will be used")], ["refused"]],
    ["counter-drone system as the model", [r("model", "Skywall 100", "a Skywall 100 net launcher")], ["refused"]],
    ["the drone named next to a dock is its aircraft, not the dock model", [r("vendor", "DJI", "a DJI Dock with the M30T"), r("model", "M30T", "a DJI Dock with the M30T")], ["kept", "refused"]],
    ["a service company is never the dock maker", [r("vendor", "Citymesh", "Citymesh runs the drone-in-a-box network"), r("count", 3, "three drone-in-a-box stations")], ["refused", "kept"]],
    ["a site with no dock in its own words is kept when the group names a dock", [r("model", "DJI Dock 2", "a DJI Dock 2"), r("site", "Haven", "installed at the Haven fire station")], ["kept", "kept"]],
    ["rows of different groups do not lend each other a dock", [r("model", "DJI Dock 2", "a DJI Dock 2", "g1"), r("count", 4, "four drones", "g2")], ["kept", "refused"]],
    ["a row with no group stands alone", [r("count", 4, "four drones", null), r("model", "DJI Dock 2", "a DJI Dock 2", null)], ["refused", "kept"]],
    ["a drone installed at fixed places is a docked drone (Belgian fire zone)", [r("count", 4, "Citymesh installeerde vier drones waar de brandweerzone beroep op kan doen"), r("site", "Affligem", "in Affligem, Halle en Asse")], ["kept", "kept"]],
    ["drones installed at mountain huts (Polish)", [r("site", "schronisko", "Drony zainstalowane przy schronisku nad jeziorem")], ["kept"]],
    ["the installation of drones at four locations", [r("count", 4, "Het testproject voorziet de installatie van drones op vier strategische locaties")], ["kept"]],
    ["a drone based at a station is not installed", [r("site", "Couvin", "L'engin, basé à Couvin, offre de belles perspectives")], ["refused"]],
    ["software installed on drones is not a docked drone", [r("count", 3, "new software was installed on our three drones")], ["refused"]],
    ["another maker's dock is kept as evidence", [r("vendor", "Skydio", "two Skydio Dock for X10 units"), r("model", "Skydio Dock", "two Skydio Dock for X10 units")], ["kept", "kept"]],
  ])("%s", (_n, rows, want) => expect(verdicts(rows)).toEqual(want));
});
