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
    ["a dock aircraft with a dock word", "The Matrice 3TD flies from the docking station on the roof."],
  ])("%s", (_c, words) => expect(mentionsDock(words)).toBe(true));

  it.each([
    ["plain drones", "The police bought a total of 3 drones, each with its own specialty."],
    ["a drone model", "the police zone acquired the DJI Matrice 30T (M30T) drone"],
    ["a harbour dock", "Het schip lag aan de kaai bij het Kattendijkdok."],
    ["dockworkers", "Antwerp dock workers went on strike."],
    ["pilots", "Seven pilots were trained for this."],
    ["a DFR programme", "the DFR program deploys drones to calls for service with responding personnel."],
    // Owner, 19 Nov 2026: "don't treat dock aircraft as docks".
    ["a dock aircraft alone: Matrice 3TD", "The force now flies a DJI Matrice 3TD."],
    ["a dock aircraft alone: M4TD", "De zone kocht twee M4TD drones."],
    ["a dock aircraft alone: Matrice 5TD", "Policja kupiła drona Matrice 5TD."],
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

// Phrases mined from saved pages about our accounts, 19 Nov 2026 (owner: "build that list more based on the saved
// pages"). Each with a sentence from a page and a false friend that must stay "not a dock".
describe("dock words from the saved pages (19 Nov 2026)", () => {
  it.each([
    ["EN drones-in-a-box (plural)", "In elk van de 35 hulpverleningszones zullen er twee Drones-in-a-Box beschikbaar zijn."],
    ["EN drone-boxes", "Using docked drones (drone-boxes) and live video feeds, teams can spot risk situations earlier."],
    ["EN drones in boxes", "the deployment of remotely operated ‘drones in boxes’ from strategically located stations"],
    ["EN return to their boxes", "At the end of the task, the drones return to their boxes where they recharge."],
    ["EN automated charging station", "The drones are housed in secure, weatherproof, automated charging stations on the roof."],
    ["EN autonomous charging station", "a drone docking station (also known as a ‘drone-in-a-box’ or autonomous charging station)"],
    ["NO værbeskyttet boks", "En drone står ferdig ladet i en værbeskyttet boks på et strategisk sted."],
    ["NO drone-stasjon", "skal faste fjernstyrte drone-stasjoner gi politiet øyne på hendelser"],
    ["NL drone in de box", "Brandweer Twente heeft een zogenaamde ‘drone in de box’ ontworpen."],
    ["NL weersbestendige box", "Het toestel stijgt autonoom op vanuit een beveiligde en weersbestendige box."],
    ["FR station de décollage", "La station de décollage de l'imposant drone à l'arrière de la caserne de Mouscron."],
    ["ES estaciones autónomas", "integrando tecnología de vanguardia, estaciones autónomas, drones, centro de control"],
    ["IT hub autonomi", "L’OIS prevede la realizzazione di una rete di hub autonomi per droni"],
    ["IT stazione automatizzata", "il sistema comprende una stazione automatizzata da cui il drone risiede, decolla e rientra"],
    ["IT stazioni automatizzate", "vere e proprie stazioni automatizzate dalle quali i droni possono decollare"],
    ["FI drooni-laatikko", "Drooni-laatikko sijoitetaan Kouvolan pääpoliisiaseman katolle."],
    ["CS dokovacích stanic", "poskytují finanční prostředky na pořízení nových dokovacích stanic pro drony."],
    ["CS dokovacích stanicích", "Drony čekají na vzlet ve speciálních dokovacích stanicích."],
    ["CS dockované drony", "Za sezónu 2025 dockované drony v NPČS nalétaly přes 100 hodin."],
    ["CS dockovaný dron", "Ručně obsluhovaný a dockovaný dron: co se liší"],
    ["CS dockovanými drony", "S dockovanými drony se mění způsob práce."],
    ["IS drónadokka", "Með tilkomu svokallaðra drónadokka, þar sem drónar eru geymdir og sjálfvirkt tilbúnir til flugs"],
    ["IS drónadokkan", "en fimmta drónadokkan er nú í uppsetningu"],
  ])("%s", (_c, words) => expect(mentionsDock(words)).toBe(true));

  it.each([
    ["the PoAB DronePortal is a traffic platform", "Operational in the Antwerp port area since mid-March 2021, the PoAB DronePortal"],
    ["a laptop docking station", "Levering van laptops met USB-C docking station voor de politiezone."],
    ["a notebook dock", "Every officer gets a notebook docking station at the desk."],
    ["an EV charging station", "The council installed a charging station for electric vehicles at the police station."],
    ["drone-based surveying (Swedish)", "drönarbaserad inmätning är ett fullgott alternativ"],
    ["a box of parts", "the drone came out of the box and was flown by the pilot"],
    ["a delivery box", "Her senker dronen boksen med medisiner via en line."],
    ["a fire station", "Crew Commander Liam Common, a drone operator at Leighton Buzzard Fire Station"],
    ["the harbour (Dutch haven)", "In de haven van Antwerpen worden drones o.a. ingezet voor het opsporen van drijfvuil."],
    ["a radio base station", "un sistema di comunicazione radio composto da apparati portatili e una stazione fissa"],
    ["a control station", "These UAS are controlled from a command station that is kept within range."],
  ])("not a dock: %s", (_c, words) => expect(mentionsDock(words)).toBe(false));
});
