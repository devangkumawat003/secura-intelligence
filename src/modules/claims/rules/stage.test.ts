import { describe, expect, it } from "vitest";
import { currentStage, dockStage, futureIntentPhrases, stageCapForWords, stageWordingViolation, stageForWords, trialPhrases, type StageClaimInput } from "./stage";

const claim = (
  id: string,
  stage: StageClaimInput["stage"],
  date: string | null,
  confidence: StageClaimInput["confidence"] = "verified",
  scope?: StageClaimInput["scope"],
): StageClaimInput => ({ id, stage, orderDate: date ? new Date(date) : null, confidence, scope });

const stageOf = (...c: StageClaimInput[]) => currentStage(c)?.stage ?? null;

describe("9.3 v2 (S-local-45): the stage only goes up", () => {
  it.each([
    ["Pilot then Procurement → Procurement", [["pilot", "2025-01-01"], ["procurement", "2026-01-01"]], "procurement"],
    ["Procurement then Pilot (bought for a trial) → Procurement", [["procurement", "2025-01-01"], ["pilot", "2026-01-01"]], "procurement"],
    ["Deployed then a plan for more → Deployed", [["deployed", "2025-05-01"], ["intent", "2026-11-05"]], "deployed"],
    ["Expanded then Deployed → Expanded", [["expanded", "2025-06-01"], ["deployed", "2026-03-01"]], "expanded"],
    ["BTP: Deployed, Expanded, tender, plan → Expanded", [["deployed", "2025-05-01"], ["expanded", "2026-02-01"], ["procurement", "2026-11-05"], ["intent", "2026-11-06"]], "expanded"],
    ["Intent then Pilot then Intent → Pilot", [["intent", "2024-01-01"], ["pilot", "2025-01-01"], ["intent", "2026-01-01"]], "pilot"],
  ] as const)("%s", (_c, facts, expected) => {
    expect(stageOf(...facts.map(([st, d], i) => claim(`c${i}`, st, `${d}T00:00:00Z`)))).toBe(expected);
  });

  it("the anchor is the newest fact at the highest stage", () => {
    const r = currentStage([claim("d1", "deployed", "2024-01-01T00:00:00Z"), claim("d2", "deployed", "2026-01-01T00:00:00Z"), claim("p", "pilot", "2026-06-01T00:00:00Z")]);
    expect(r?.anchorClaimId).toBe("d2");
  });

  it("Likely facts never set the stage", () => {
    expect(stageOf(claim("p", "pilot", "2025-05-01T00:00:00Z"), claim("d", "deployed", "2026-05-01T00:00:00Z", "likely"))).toBe("pilot");
  });

  it("no Verified fact → no stage", () => {
    expect(currentStage([claim("a", "pilot", "2026-01-01T00:00:00Z", "likely")])).toBeNull();
  });

  it("with no Ended, undated facts count (only the highest matters)", () => {
    expect(stageOf(claim("p", "pilot", "2025-01-01T00:00:00Z"), claim("d", "deployed", null))).toBe("deployed");
  });
});

describe("9.3 v2: only a newer Ended brings it down", () => {
  it("a newer Ended ends it", () => {
    expect(stageOf(claim("d", "deployed", "2024-01-10T00:00:00Z"), claim("e", "ended", "2026-02-10T00:00:00Z"))).toBe("ended");
  });

  it("an older Ended never outranks a newer fact; the newer fact restarts the stage", () => {
    expect(stageOf(claim("e", "ended", "2022-03-01T00:00:00Z"), claim("d", "deployed", "2026-05-01T00:00:00Z"))).toBe("deployed");
    expect(stageOf(claim("d", "deployed", "2024-01-01T00:00:00Z"), claim("e", "ended", "2025-01-01T00:00:00Z"), claim("p", "pilot", "2026-01-01T00:00:00Z"))).toBe("pilot");
  });

  it.each(["intent", "pilot", "procurement", "deployed", "expanded"] as const)("same month: Ended beats %s", (other) => {
    expect(stageOf(claim("o", other, "2026-05-28T00:00:00Z"), claim("e", "ended", "2026-05-02T00:00:00Z"))).toBe("ended");
  });

  it("an Ended with only the saved day ends nothing and is held for a person", () => {
    const r = currentStage([claim("d", "deployed", "2024-01-01T00:00:00Z"), claim("e", "ended", null)]);
    expect(r?.stage).toBe("deployed");
    expect(r?.heldEndedIds).toEqual(["e"]);
  });

  it("after a dated Ended, undated facts do not restart the stage", () => {
    expect(stageOf(claim("d", "deployed", "2024-01-01T00:00:00Z"), claim("e", "ended", "2025-01-01T00:00:00Z"), claim("p", "pilot", null))).toBe("ended");
  });
});

describe("9.3 v2: Expansion (a lower fact after the stage went live)", () => {
  it("Deployed, then a plan for more → Expansion: Intent", () => {
    const r = currentStage([claim("d", "deployed", "2025-05-01T00:00:00Z"), claim("plan", "intent", "2026-11-05T00:00:00Z")]);
    expect(r).toMatchObject({ stage: "deployed", expansion: { stage: "intent", claimId: "plan" } });
  });

  it("the highest later step wins: a tender after the plan → Expansion: Procurement", () => {
    const r = currentStage([claim("d", "deployed", "2025-05-01T00:00:00Z"), claim("plan", "intent", "2026-03-01T00:00:00Z"), claim("t", "procurement", "2026-09-01T00:00:00Z")]);
    expect(r?.expansion).toEqual({ stage: "procurement", claimId: "t" });
  });

  it("the pilot before going live is history, not an Expansion", () => {
    expect(currentStage([claim("p", "pilot", "2024-01-01T00:00:00Z"), claim("d", "deployed", "2025-01-01T00:00:00Z")])?.expansion).toBeNull();
  });

  it("a lower fact from the same month as the first live fact is not an Expansion (the same article's backstory)", () => {
    expect(currentStage([claim("d", "deployed", "2025-05-03T00:00:00Z"), claim("p", "pilot", "2025-05-03T00:00:00Z")])?.expansion).toBeNull();
  });

  it("no Expansion before the stage is live", () => {
    expect(currentStage([claim("pr", "procurement", "2025-01-01T00:00:00Z"), claim("i", "intent", "2026-01-01T00:00:00Z")])?.expansion).toBeNull();
  });

  it("once the new sites are live the stage is Expanded and the plan is history", () => {
    const r = currentStage([claim("d", "deployed", "2024-01-01T00:00:00Z"), claim("plan", "intent", "2025-01-01T00:00:00Z"), claim("x", "expanded", "2026-01-01T00:00:00Z")]);
    expect(r).toMatchObject({ stage: "expanded", expansion: null });
  });
});

describe("9.3 v2: Dock stage uses only facts about the dock", () => {
  const facts = [
    claim("handheld", "deployed", "2018-01-01T00:00:00Z", "verified", "drones"),
    claim("dock-pilot", "pilot", "2026-03-01T00:00:00Z", "verified", "dock"),
    claim("old", "expanded", "2020-01-01T00:00:00Z"),
  ];
  it("Drone stage counts every fact; Dock stage only the dock facts", () => {
    expect(currentStage(facts)?.stage).toBe("expanded");
    expect(dockStage(facts)?.stage).toBe("pilot");
  });
  it("no dock fact → no Dock stage", () => {
    expect(dockStage([claim("h", "deployed", "2018-01-01T00:00:00Z")])).toBeNull();
  });
});

describe("9.3 / 9.13 stage words: future intent never sets Deployed", () => {
  it.each([
    ["en will", "The police will deploy docked drones next year.", ["will"]],
    ["en plans to", "The city plans to roll out a DFR program.", ["plans to"]],
    ["en aims to", "The force aims to launch drones from docks.", ["aims to"]],
    ["pt pretende (accented text)", "A GNR pretende instalar drones nas esquadras.", ["pretende"]],
    ["es tiene previsto", "La policía tiene previsto desplegar drones.", ["tiene previsto"]],
    ["fr prévoit (accent-insensitive)", "La gendarmerie prévoit des drones.", ["prevoit"]],
    ["de soll", "Die Polizei soll Drohnen an Stationen bekommen.", ["soll"]],
    ["no skal", "Politiet skal ta i bruk droner.", ["skal"]],
  ])("%s", (_c, quote, expected) => {
    expect(futureIntentPhrases(quote)).toEqual(expect.arrayContaining(expected));
  });

  it.each([
    ["operating program", "The unit is operating three DJI Docks across the county."],
    ["past tense", "Officers launched the drone from the dock 42 times last month."],
    ["word inside another word is ignored (goodwill)", "A goodwill gesture from the vendor."],
    // Owner decision 25: these mostly do not mean the future.
    ["English plant", "Drones watch the treatment plant."],
  ])("no future intent: %s", (_c, quote) => {
    expect(futureIntentPhrases(quote)).toEqual([]);
  });

  it("Deployed or Expanded with future wording is a violation; Pilot is not", () => {
    const quote = "The council will approve a pilot.";
    expect(stageWordingViolation("deployed", quote)).toEqual(["will"]);
    expect(stageWordingViolation("expanded", quote)).toEqual(["will"]);
    expect(stageWordingViolation("pilot", quote)).toEqual([]);
  });

  it("stageForWords re-tags Deployed / Expanded on future words as Intent (owner decision 25)", () => {
    expect(stageForWords("deployed", "The force will use docks.")).toBe("intent");
    expect(stageForWords("expanded", "Plans to add two more docks: the city plans to add them.")).toBe("intent");
    expect(stageForWords("deployed", "The force uses docks.")).toBe("deployed");
    expect(stageForWords("pilot", "The force will test docks.")).toBe("pilot");
  });
});

describe("trial words cap the stage at Pilot (remediation plan Phase 7, 19 Nov 2026)", () => {
  it.each([
    ["de", "Es ist Teil eines Pilotprojekts, das die Hamburger Polizei derzeit erprobt."],
    ["de", "In der Testphase fliegen zwei Drohnen."],
    ["de", "Von hier aus starten die Testflüge."],
    ["de", "Bei einer Großübung der Feuerwehr"],
    ["en", "the PolAir-Remote drone trial"],
    ["en", "RCMP tested the drones in Red Deer"],
    ["en", "a joint exercise with the fire service"],
    ["en", "a live demonstration of the dock"],
    ["fr", "une phase d'expérimentation à Lille"],
    ["es", "un proyecto piloto en Madrid"],
    ["pt", "o projeto-piloto da PSP"],
    ["it", "la sperimentazione dei droni"],
    ["nl", "een proefproject met drones"],
    ["no", "Vi tester nå en modell med ett nasjonalt kommandosenter"],
    ["sv", "ett försök med drönare"],
    ["fi", "drooni-kokeilu alkoi"],
    ["pl", "pilotażowy program policji"],
    ["cs", "zkušební provoz dronů"],
    ["hu", "a próbaüzem során"],
    ["ro", "un proiect pilot al poliției"],
    ["hr", "pilotni projekt policije"],
    ["bg", "тестов полет на дрона"],
    ["el", "πιλοτικό πρόγραμμα της αστυνομίας"],
    ["tr", "deneme uçuşu yapıldı"],
    ["lt", "bandomasis projektas"],
  ])("%s: %s → pilot", (_lang, words) => {
    expect(stageCapForWords("deployed", words)).toMatchObject({ stage: "pilot", why: "trial" });
    expect(stageForWords("expanded", words)).toBe("pilot");
    expect(trialPhrases(words).length).toBeGreaterThan(0);
  });

  it.each([
    ["a drone pilot", "Drone pilots fly every day from the station"],
    ["remotely piloted aircraft", "Remotely Piloted Aircraft Systems have been used since 2020"],
    ["a court trial", "The suspect will stand trial; the force uses drones daily"],
    ["exercising a power", "The force exercises its powers with drones in daily use"],
    ["a test result", "An officer tested positive"],
    ["testimony", "Testimony from officers about the drones"],
    ["a budget year (es)", "el ejercicio 2025 de la policía"],
    ["a pilot's (cs)", "pilotní průkaz pro drony"],
    ["shows (pl)", "pokazuje drony w akcji"],
    ["in practice (hu)", "a gyakorlatban a drónok"],
  ])("false friend: %s → no trial", (_c, words) => {
    expect(trialPhrases(words)).toEqual([]);
  });

  // Owner, 19 Nov 2026: a finished trial or test is Pilot, not Ended; Ended means the programme itself stopped.
  it.each([
    ["en", "The force finished testing the docks in March."],
    ["en", "The trial ended after six months."],
    ["en", "The pilot project came to an end in 2024."],
    ["pl", "Tatrzańskie ochotnicze pogotowie ratunkowe zakończyło testy nowych stacji dokujących dla dronów."],
    ["de", "Die Testphase ist abgeschlossen."],
    ["de", "Der Pilotversuch der Feuerwehr wurde beendet."],
    ["da", "Med forsøgsordningen afsluttet, kan vi også begynde at kigge ind i de fremtidige perspektiver"],
    ["no", "Prøveprosjektet med droner er avsluttet."],
    ["nl", "Het proefproject met drones is afgerond."],
    ["fr", "La phase d'expérimentation est terminée."],
    ["es", "Finalizó la prueba piloto con drones."],
  ])("%s ended on trial words → pilot: %s", (_lang, words) => {
    expect(stageCapForWords("ended", words)).toMatchObject({ stage: "pilot", why: "trial" });
    expect(stageForWords("ended", words)).toBe("pilot");
  });

  it.each([
    ["the programme stopped", "The force stopped its drone programme in 2024."],
    ["a service ended", "Politiet har avsluttet bruken av droner i Oslo."],
    ["a contract ended", "The drone contract ended in May."],
    ["a false friend (court trial)", "The drone unit was disbanded after the murder trial."],
    ["a false friend (drone pilots)", "Drone pilots flew until the service ended."],
  ])("ended without trial words stays ended: %s", (_c, words) => {
    expect(stageCapForWords("ended", words)).toBeNull();
    expect(stageForWords("ended", words)).toBe("ended");
  });

  it("future words never move an Ended", () => {
    expect(stageCapForWords("ended", "The force will end its drone programme next year.")).toBeNull();
  });

  it("future words win over trial words (Intent below Pilot); other stages are never capped", () => {
    expect(stageCapForWords("deployed", "Die Polizei will die Drohnen ab 2027 im Testbetrieb erproben")).toMatchObject({ stage: "intent", why: "future" });
    expect(stageCapForWords("pilot", "a trial that will start in May")).toBeNull();
    expect(stageCapForWords("procurement", "tender for a trial")).toBeNull();
    expect(stageCapForWords("deployed", "The DFR program deploys drones to calls")).toBeNull();
  });
});
