import { describe, expect, it } from "vitest";
import { currentStage, futureIntentPhrases, stageWordingViolation, type StageClaimInput } from "./stage";

const claim = (
  id: string,
  stage: StageClaimInput["stage"],
  date: string,
  confidence: StageClaimInput["confidence"] = "confirmed",
): StageClaimInput => ({ id, stage, eventDate: new Date(date), confidence });

describe("9.3 current stage = most recent Confirmed stage claim", () => {
  it("a 2022 Ended never outranks a 2026 Deployed", () => {
    const result = currentStage([
      claim("old-ended", "ended", "2022-03-01T00:00:00Z"),
      claim("new-deployed", "deployed", "2026-05-01T00:00:00Z"),
    ]);
    expect(result).toEqual({ stage: "deployed", anchorClaimId: "new-deployed" });
  });

  it("a newer Ended does end the program", () => {
    const result = currentStage([
      claim("deployed", "deployed", "2024-01-10T00:00:00Z"),
      claim("ended", "ended", "2026-02-10T00:00:00Z"),
    ]);
    expect(result?.stage).toBe("ended");
  });

  it("Likely stage claims never set the stage", () => {
    const result = currentStage([
      claim("pilot", "pilot", "2025-05-01T00:00:00Z"),
      claim("likely-deployed", "deployed", "2026-05-01T00:00:00Z", "likely"),
    ]);
    expect(result?.stage).toBe("pilot");
  });

  it("no Confirmed claim → no stage", () => {
    expect(currentStage([claim("a", "pilot", "2026-01-01T00:00:00Z", "likely")])).toBeNull();
  });

  it.each([
    ["Ended beats Expanded", "ended", "expanded"],
    ["Expanded beats Deployed", "expanded", "deployed"],
    ["Deployed beats Procurement", "deployed", "procurement"],
    ["Procurement beats Pilot", "procurement", "pilot"],
    ["Pilot beats Intent", "pilot", "intent"],
  ] as const)("same-month tie: %s (ladder order)", (_c, winner, loser) => {
    const result = currentStage([
      claim("loser", loser, "2026-05-28T00:00:00Z"),
      claim("winner", winner, "2026-05-02T00:00:00Z"),
    ]);
    expect(result?.stage).toBe(winner);
  });

  it("ladder does not apply across months: April Ended loses to May Pilot", () => {
    const result = currentStage([
      claim("ended", "ended", "2026-04-30T00:00:00Z"),
      claim("pilot", "pilot", "2026-05-01T00:00:00Z"),
    ]);
    expect(result?.stage).toBe("pilot");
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
    ["de plant", "Die Polizei plant Drohnen an Stationen.", ["plant"]],
  ])("%s", (_c, quote, expected) => {
    expect(futureIntentPhrases(quote)).toEqual(expect.arrayContaining(expected));
  });

  it.each([
    ["operating program", "The unit is operating three DJI Docks across the county."],
    ["past tense", "Officers launched the drone from the dock 42 times last month."],
    ["word inside another word is ignored (goodwill)", "A goodwill gesture from the vendor."],
  ])("no future intent: %s", (_c, quote) => {
    expect(futureIntentPhrases(quote)).toEqual([]);
  });

  it("Deployed with future wording is a violation; Pilot is not", () => {
    const quote = "The council will approve a pilot.";
    expect(stageWordingViolation("deployed", quote)).toEqual(["will"]);
    expect(stageWordingViolation("pilot", quote)).toEqual([]);
  });
});
