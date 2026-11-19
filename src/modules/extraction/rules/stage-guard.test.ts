import { describe, expect, it } from "vitest";
import { autoAcceptDateProblem, namesDrone, stageGuard, type StageGuardRefusal } from "./stage-guard";

describe("stageGuard: the preview's wrong stage accepts (19 Nov 2026) now wait for a person", () => {
  it.each<[string, string, string, string, StageGuardRefusal]>([
    // [case, words, stage, page title, expected refusal]
    ["1 PL Masovian Voivodeship Office: a cancelled procurement as Ended", "Postępowanie/cześć postępowania zakończyła się unieważnieniem", "ended", "EZamowienia", "no_drone_named"],
    ["2 PL State Fire Service: a rescue vehicle", "Przedmiotem planowanego zamówienia opracowanie projektu, wykonanie i dostawa jednego fabrycznie nowego lekkiego samochodu rozpoznawczo ratowniczego", "intent", "600834-2026 - Plan zakupu - TED", "no_drone_named"],
    ["3 NL Noord-Holland: a road-works contract", "Na een vrij zwaar aanbestedingstraject rolde Boskalis uiteindelijk als beste uit de bus.", "procurement", "N241: gegund op samenwerking", "no_drone_named"],
    ["4 GB Dundee: a Christmas show tender, the words name no drone", "The council is issuing a tender for the show and, subject to procurement, the “display has the potential to provide an extra touch of festive magic”.", "intent", "Dundee Christmas light switch-on 2026 plans revealed", "no_drone_named"],
    ["5 CH armasuisse: a counter-drone system", "Armasuisse hat den Auftrag, ein Drohnenabwehrsystem gegen Mini- und Mikrodrohnen zu beschaffen.", "procurement", "Welche Mini- und Mikrodrohnen soll Armasuisse beschaffen?", "counter_drone"],
    ["6 GB Darlington: Amazon parcel deliveries", "A councillor has welcomed Amazon's plans for a town to become the first in the UK to offer deliveries by drone.", "intent", "Darlington council welcomes Amazon drone delivery plans", "delivery"],
  ])("%s", (_n, words, stage, title, why) => {
    expect(stageGuard({ words, stage, title })).toEqual({ ok: false, why });
  });
});

describe("stageGuard: reject and review kinds of the acceptance criteria", () => {
  it.each<[string, string, string, string | null, StageGuardRefusal]>([
    ["a drone light show", "The town will host a drone light show on New Year's Eve.", "intent", null, "light_show"],
    ["a light show named only in the title", "The council issued a tender for 300 drones for the event.", "procurement", "Drone light show planned for the harbour festival", "light_show"],
    ["unknown drones over an airport", "Police investigated drone sightings over the airport on Tuesday.", "deployed", null, "counter_drone"],
    ["a helicopter, no drone", "The police helicopter was deployed to the search.", "deployed", null, "aircraft"],
    ["a research project", "Students at the university are testing drones for crop mapping.", "pilot", null, "research"],
    ["drone rules, no drone use", "A no-fly zone for drones was announced over the prison.", "intent", null, "rules"],
    ["a network of bodies", "The drone network brings together regional partners.", "intent", null, "network"],
    ["a council decision (a person judges)", "The council approved the purchase of a drone for the fire service.", "procurement", null, "needs_person"],
    ["words the patterns cannot sort", "Drones and public safety.", "deployed", null, "needs_person"],
    ["blood-sample deliveries", "Drones will carry blood samples between the hospitals.", "intent", null, "delivery"],
  ])("%s", (_n, words, stage, title, why) => {
    expect(stageGuard({ words, stage, title })).toEqual({ ok: false, why });
  });
});

describe("stageGuard: never above the stage the words carry", () => {
  it.each<[string, string, string, boolean]>([
    ["a trial read as Pilot", "Die Feuerwehr testet seit Mai eine Drohne.", "pilot", true],
    ["a trial read as Deployed", "Die Feuerwehr testet seit Mai eine Drohne.", "deployed", false],
    ["a purchase read as Procurement", "The force bought three drones last month.", "procurement", true],
    ["a purchase read as Expanded", "The force bought three drones last month.", "expanded", false],
    ["a plan read as Intent", "The police plan to buy drones next year.", "intent", true],
    ["a used-in-a-search read as Deployed", "The police used a drone to find the missing man.", "deployed", true],
    ["Ended with no dock or team words", "The drone was used for the last time at the festival.", "ended", false],
    ["a dock: the stage the words give", "Politiezone Antwerpen zet een drone-in-a-box in vanop het dak.", "deployed", true],
    ["a drone on call around the clock", "Brannvesenet har nå drone på vakt døgnet rundt.", "deployed", true],
    ["in use since they were bought: Deployed", "Drones were deployed 114 times across Northern Ireland since they were first purchased in June 2013;", "deployed", true],
    ["German 'setzte … ein': Deployed", "So setzte die Polizei beim Fußballspiel des HSV am 15.05.2024 zwei Drohnen ein.", "deployed", true],
    ["Spanish 'cuentan con': Deployed", "Actualmente, la Policía Local cuenta con dos drones.", "deployed", true],
    ["Portuguese acquisition: Procurement", "Aquisição de um Drone de Vigilância e Reconhecimento para Proteção Civil", "procurement", true],
    ["a purchase is never Expanded", "Drones were deployed 114 times since they were first purchased.", "expanded", false],
  ])("%s", (_n, words, stage, ok) => {
    expect(stageGuard({ words, stage }).ok).toBe(ok);
  });
});

describe("namesDrone (the word sort's drone words, any language, plus dock words and drone products)", () => {
  it.each<[string, boolean]>([
    ["De politie zet een drone in.", true],
    ["Policja kupiła nowego drona.", true],
    ["Straż pożarna używa dronem do poszukiwań.", true],
    ["Die Drohnenstaffel der Feuerwehr", true],
    ["Polisen har fått en ny drönare.", true],
    ["The force flies a DJI Matrice 30T.", true],
    ["UAS operations at the airport", true],
    ["Dronning Sonja åpnet den nye brannstasjonen.", false],
    ["Nowy samochód dla straży pożarnej.", false],
    ["", false],
  ])("%s → %s", (words, expected) => {
    expect(namesDrone(words)).toBe(expected);
  });
});

describe("autoAcceptDateProblem (the date's own words state it; never the article's publish time)", () => {
  it.each<[string, string, string | null, "day" | "month" | "year" | null, ReturnType<typeof autoAcceptDateProblem>]>([
    ["7 GB Lisburn: the article's publish and update time", "14:44, 09 Jun 2026Updated 14:48, 09 Jun 2026", "2026-06-09", "day", "publish_time"],
    ["a timestamp", "14:44, 09 Jun 2026", "2026-06-09", "day", "publish_time"],
    ["a dateline", "Published 3 May 2026", "2026-05-03", "day", "publish_time"],
    ["a date in the sentence", "In June 2025 the police started flying drones.", "2025-06-01", "month", null],
    ["a year in the sentence", "Since 2024 the fire service has a drone.", "2024-01-01", "year", null],
    ["words with no date", "The police started flying drones.", "2025-06-01", "month", "not_stated"],
    ["a finer date than the words", "In June 2025 the police started flying drones.", "2025-06-12", "day", "not_stated"],
    ["no value", "In June 2025 the police started flying drones.", null, null, "not_stated"],
  ])("%s", (_n, words, eventDate, precision, expected) => {
    expect(autoAcceptDateProblem(words, eventDate, precision)).toBe(expected);
  });
});
