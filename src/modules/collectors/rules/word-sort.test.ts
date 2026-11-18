import { describe, expect, it } from "vitest";
import { wordSort } from "./word-sort";

// Owner, 11 Nov 2026: UK pages that describe a dock without the word "dock" are dock evidence (sort = relevant).
// Each sentence is quoted from a saved page (docs/research/logs/gb-docks-2026-11-11/web-notes.md).
describe("wordSort: UK dock wording", () => {
  it.each([
    "The drones sit in weatherproof rooftop boxes and can be launched at the touch of a button from a police control room",
    "The drones sit in boxes on the roof of police buildings",
    "a drone being flown from an IDI Automated Deployment System (ADS) – essentially a remote box from which the drone is launched",
    "a drone is situated on a rooftop where it can be deployed from the force control room",
    "the drone is ready to launch because it's in a box",
    "will eventually be housed in weatherproof 'drone hubs'",
    "Police increase drone launch sites to seven during pioneering project",
    "take-off and landing boxes on the roofs of selected buildings for the drones",
  ])("%s → relevant", (text) => {
    expect(wordSort(text, "en").sort).toBe("relevant");
  });

  it("a plain drone page with none of these words stays maybe", () => {
    expect(wordSort("The force bought three drones with thermal cameras.", "en").sort).toBe("maybe");
  });
});

// Word sort v2 (remediation plan Phase 4 item 3): the page's own language, dock products alone, drone tender codes.
describe("wordSort v2: the page's language, dock products, drone tender codes", () => {
  it.each<[string, string, Parameters<typeof wordSort>[1], string]>([
    ["a French page found by a Dutch search", "La police municipale teste un drone pour surveiller le marché.", ["fr", "nl"], "maybe"],
    ["a Polish page sorted with Polish words", "Policja kupiła bezzałogowy statek powietrzny.", "pl-PL", "maybe"],
    ["the same Polish page sorted only as English (v1's mistake)", "Policja kupiła bezzałogowy statek powietrzny.", "en", "noise"],
    ["Bokmål (nb-NO) uses the Norwegian list", "Politiet tar i bruk droner i Oslo.", "nb-NO", "maybe"],
    ["no language: every language's words", "Straż pożarna otrzymała drony.", null, "maybe"],
    ["a language we hold no list for: every language's words", "Policja kupiła drony.", "zz", "maybe"],
    ["a dock product alone is relevant", "The force installed a DJI Dock 2 on the roof of the station.", "en", "relevant"],
    ["a dock-only aircraft alone is relevant", "Guardia di Finanza — Matrice 3TD, SN 1581F6", "it", "relevant"],
    ["a harbour's Dock 3 alone is noise", "Ferries leave from Dock 3 at the port of Dover.", "en", "noise"],
    ["a generic dock word alone is noise", "Workers at the dock went on strike; the docking station for laptops is new.", "en", "noise"],
    ["a dock word next to a drone word stays relevant", "Police drones launch from a docking station.", "en", "relevant"],
    ["a page with nothing stays noise", "The council approved the new budget for road repairs.", "en", "noise"],
  ])("%s → %s", (_name, text, lang, want) => {
    expect(wordSort(text, lang).sort).toBe(want);
  });

  it("a drone tender code is always relevant, whatever the words", () => {
    const r = wordSort("Supply of equipment for the border guard.", null, null, { cpvCodes: ["35000000", "35613000"] });
    expect(r).toMatchObject({ sort: "relevant", cpvHit: "35613000" });
    expect(wordSort("Supply of equipment.", null, null, { cpvCodes: ["35613100"] }).sort).toBe("relevant");
    expect(wordSort("Supply of equipment.", null, null, { cpvCodes: ["35000000"] }).sort).toBe("noise");
  });
});
