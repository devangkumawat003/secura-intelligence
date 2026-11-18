import { describe, expect, it } from "vitest";
import { isUnknownVendorAnswer, mentionsDock } from "./dock-words";

describe("mentionsDock: words that name a drone dock", () => {
  it.each([
    ["EN drone-in-a-box", "the force is currently testing a so-called ‘drone-in-a-box’."],
    ["EN DiaB", "Momenteel staan er reeds een 30 tal Drones-in-a-Box (of DiaB’s) geïnstalleerd"],
    ["EN DJI Dock", "Two DJI Dock 3 units sit on the detachment rooftop"],
    ["EN docking station", "dispatch drones from docking stations strategically located"],
    ["EN safety drone", "De Brandweerzone Oost-Limburg neemt een zogenaamde \"safety drone\" in gebruik."],
    ["EN autonomous drone", "an autonomous drone system, installed on a secure platform"],
    ["NL dronebox", "Nu staat er een tweede dronebox op het dak van transportbedrijf Essers"],
    ["NL basisstation", "Het basisstation staat achter de brandweerkazerne in Geel."],
    ["NL interventiedrone", "De autonome interventiedrone, die op DronePort gestationeerd staat"],
    ["NL beschermende box", "De drone is ondergebracht in een beschermende box op het dak"],
    ["NL volautomatische drone", "Deze week hebben ze zelfs een volautomatische drone in gebruik genomen."],
    ["FR drones automatisés", "le déploiement de drones automatisés"],
    ["FR station d'accueil", "une station d'accueil sur le toit de la caserne"],
    ["DE fest installierte Drohne", "eine fest installierte Drohne auf dem Dach der Feuerwache in Eupen"],
    ["DE Drohnenstation", "Die Drohnenstation steht neben der Wache."],
  ])("%s", (_c, words) => expect(mentionsDock(words)).toBe(true));

  it.each([
    ["plain drones", "The police bought a total of 3 drones, each with its own specialty."],
    ["a drone model", "the police zone acquired the DJI Matrice 30T (M30T) drone"],
    ["a harbour dock", "Het schip lag aan de kaai bij het Kattendijkdok."],
    ["dockworkers", "Antwerp dock workers went on strike."],
    ["pilots", "Seven pilots were trained for this."],
    ["a DFR programme", "the DFR program deploys drones to calls for service with responding personnel."],
  ])("not a dock: %s", (_c, words) => expect(mentionsDock(words)).toBe(false));
});

describe("isUnknownVendorAnswer", () => {
  it.each([
    ["Unknown", true],
    ["unknown ", true],
    ["DJI", false],
    [3, false],
  ])("%s → %s", (v, want) => expect(isUnknownVendorAnswer(v)).toBe(want));
});

describe("owner decision 25: dock words in every language we hold", () => {
  it.each([
    ["Norwegian", "Politiet har satt opp en dronestasjon på taket."],
    ["Italian", "Il comune ha installato una stazione droni sul tetto."],
    ["Spanish", "La policía instaló una estación de drones en la comisaría."],
    ["Polish", "Straż pożarna otrzymała stację dokującą dla drona."],
    ["Finnish", "Pelastuslaitos otti käyttöön drooniaseman."],
  ])("a dock: %s", (_c, words) => expect(mentionsDock(words)).toBe(true));
  it.each([
    ["Polish first aid", "Udzielono pierwszej pomocy poszkodowanym."],
    ["Italian first response", "Il drone per il primo intervento è stato pilotato dagli agenti."],
  ])("not a dock: %s", (_c, words) => expect(mentionsDock(words)).toBe(false));
});
