import { describe, expect, it } from "vitest";
import { stageScopeFromWords, withStageScope } from "./stage-scope";

// Real quotes from saved pages (stage-wording analysis, 11 Nov 2026).
describe("S-local-45 stage scope from the quote's words", () => {
  it.each([
    ["DFR has now expanded across five sites covering the whole of Cleveland.", "dock"],
    ["could be tasked to a drone stationed in a weatherproof box on a roof nearby", "dock"],
    ["one of the preventive measures the police zone wishes to take in this context is to launch a proof of concept with a drone in a box", "dock"],
    ["the project will see the installation of a weather-protected docking station on the roof of the police university college building", "dock"],
    ["Politiet tar i bruk droner som første respons med DJI Dock 3", "dock"],
    ["Cambridgeshire Constabulary bought DJI Matrice 4TD aircraft", "dock"],
    ["De politiezone gebruikt een drone-in-a-box op het dak", "dock"],
  ])("%s → %s", (quote, scope) => {
    expect(stageScopeFromWords(quote)).toBe(scope);
  });

  it.each([
    ["the lokeren police zone currently has three certified drone pilots."],
    ["ghent road police is not yet using this drone operationally because the pilots are still in training."],
    ["first responders were trained to fly the new drones"],
    ["la policía usa drones para primera respuesta en incendios"],
    ["les pompiers du Rhône testent un drone autonome capable de suivre une personne en train de dériver"],
  ])("%s → drones", (quote) => {
    expect(stageScopeFromWords(quote)).toBe("drones");
  });

  it("whole words for short tokens: 'nest' inside 'honest' is not a dock", () => {
    expect(stageScopeFromWords("an honest assessment of the drone unit")).toBe("drones");
  });
});

describe("stage scope: dock products and installed drones (owner, 18 Nov 2026)", () => {
  it.each([
    ["DJI Dock 4 is a dock", "The zone tests the DJI Dock 4", "dock"],
    ["the Matrice 5TD flies only from Dock 4", "with the Matrice 5TD", "dock"],
    ["Dock3 written together", "a Dock3 on the roof", "dock"],
    ["drones installed at fixed places", "Citymesh installeerde vier drones waar de brandweerzone beroep op kan doen", "dock"],
    ["Polish: drones installed at the huts", "Drony zainstalowane przy schronisku", "dock"],
    ["a hand-flown drone is drones", "The team flies a DJI Mavic 3T", "drones"],
    ["software installed on drones is drones", "new software was installed on our drones", "drones"],
    ["there is no Matrice 5D", "a Matrice 5D", "drones"],
  ])("%s", (_n, quote, want) => expect(stageScopeFromWords(quote)).toBe(want));
});

describe("withStageScope", () => {
  it("adds the scope to a stage fact from its quote; keeps a person's choice; leaves other facts alone", () => {
    expect(withStageScope("stage", {}, "DFR is now live at three sites")).toEqual({ scope: "dock" });
    expect(withStageScope("stage", { scope: "drones" }, "DFR is now live at three sites")).toEqual({ scope: "drones" });
    expect(withStageScope("stage", {}, "the unit has six drones")).toEqual({ scope: "drones" });
    expect(withStageScope("tender", { title: "Drones" }, "DFR")).toEqual({ title: "Drones" });
  });
});
