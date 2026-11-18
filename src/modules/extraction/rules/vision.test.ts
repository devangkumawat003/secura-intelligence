import { describe, expect, it } from "vitest";
import { dockWordsIn } from "@/modules/claims";
import { checkQuote } from "./quote-check";
import { mentionsDock } from "./dock-words";
import { valueInWords } from "./grounding";
import { dockPhrase, imageDescription, imageTitle, keepImage, safeFreeText, visionOutputSchema, VISION_JSON_SCHEMA, type VisionOutput } from "./vision";

const base: VisionOutput = {
  kind: "dock",
  dockVendor: "DJI",
  dockModel: "DJI Dock 3",
  droneModel: "DJI Matrice 4TD",
  software: null,
  softwareCues: null,
  readableText: null,
  description: "A white box on a flat roof next to a radio mast.",
  confidence: "high",
  stockOrProduct: false,
};
const v = (over: Partial<VisionOutput>): VisionOutput => ({ ...base, ...over });
const PARENT = "0b7c2f9e-41aa-4d2e-9c3b-5f1e2d3c4b5a";

describe("keepImage", () => {
  it.each([
    [v({}), true],
    [v({ kind: "drone" }), true],
    [v({ kind: "screen" }), true],
    [v({ kind: "site" }), true],
    [v({ kind: "people" }), false],
    [v({ kind: "other" }), false],
    [v({ confidence: "low" }), false],
    [v({ stockOrProduct: true }), false],
  ])("%j → kept %s", (out, kept) => expect(keepImage(out).keep).toBe(kept));
});

describe("dockPhrase: maker and model only from a confident read", () => {
  it.each([
    [{}, "a DJI Dock 3"],
    [{ confidence: "medium" as const }, "a drone dock (maker not visible)"],
    [{ dockModel: null }, "a DJI drone dock (model not visible)"],
    [{ dockVendor: "Unknown" as const, dockModel: null }, "a drone dock (maker not visible)"],
    [{ dockVendor: "Other" as const, dockModel: null }, "a drone dock (maker not identified)"],
    // A model that contradicts the vendor is not named.
    [{ dockVendor: "Skydio" as const, dockModel: "DJI Dock 3" as const }, "a Skydio drone dock (model not visible)"],
    [{ dockVendor: null, dockModel: "Skydio Dock for X10" as const }, "a Skydio Dock for X10"],
  ])("%j → %s", (over, phrase) => expect(dockPhrase(v(over))).toBe(phrase));
});

describe("imageDescription", () => {
  it("a confident dock photo names the dock and drone in plain words", () => {
    const text = imageDescription(v({}), { parentItemId: PARENT });
    expect(text).toBe(`Photo from the saved page ${PARENT}.\nIt shows a DJI Dock 3.\nDrone: DJI Matrice 4TD.\nDescription: A white box on a flat roof next to a radio mast.`);
    // The reader can quote it as the vendor and model, and auto-accept sees a dock in the words.
    const words = "It shows a DJI Dock 3.";
    expect(checkQuote({ pageText: text, quote: words }).found).toBe(true);
    expect(valueInWords("text", "DJI", words)).toBe(true);
    expect(valueInWords("text", "Dock 3", words)).toBe(true);
    expect(dockWordsIn(words).length).toBeGreaterThan(0);
  });

  it("an unidentified dock names a dock but no maker", () => {
    const text = imageDescription(v({ dockVendor: "Unknown", dockModel: null, droneModel: null, description: "" }), { parentItemId: PARENT });
    expect(text).toBe(`Photo from the saved page ${PARENT}.\nIt shows a drone dock (maker not visible).`);
    expect(mentionsDock("It shows a drone dock (maker not visible).")).toBe(true);
    expect(dockWordsIn(text).length).toBeGreaterThan(0);
    expect(text).not.toMatch(/DJI|Skydio/);
  });

  it("never names a dock the vision call did not identify", () => {
    const drone = imageDescription(v({ kind: "drone", dockVendor: null, dockModel: null, droneModel: "DJI Mavic 3T", description: "A drone over a car park, no dock in view." }), { parentItemId: PARENT });
    expect(drone).toBe(`Photo from the saved page ${PARENT}.\nIt shows a drone: DJI Mavic 3T.`);
    expect(dockWordsIn(drone)).toEqual([]);
    const site = imageDescription(v({ kind: "site", dockVendor: null, dockModel: null, droneModel: null, description: "The fire station roof." }), { parentItemId: PARENT });
    expect(dockWordsIn(site)).toEqual([]);
    // A "drone model" that is a dock is not named.
    const odd = imageDescription(v({ kind: "drone", droneModel: "DJI Dock 2", description: "" }), { parentItemId: PARENT });
    expect(odd).toBe(`Photo from the saved page ${PARENT}.\nIt shows a drone (model not visible).`);
  });

  it("a medium-confidence dock never names a maker, even in its free text or the text it read", () => {
    const text = imageDescription(v({ confidence: "medium", description: "A Skydio box on the roof", readableText: "DJI" }), { parentItemId: PARENT });
    expect(text).toBe(`Photo from the saved page ${PARENT}.\nIt shows a drone dock (maker not visible).`);
  });

  it("software only from the screen, and only on a screen image", () => {
    const text = imageDescription(v({ kind: "screen", dockVendor: null, dockModel: null, droneModel: null, software: "DJI FlightHub 2", description: "Operators at a video wall.", readableText: "Zone Antwerpen" }), { parentItemId: PARENT });
    expect(text).toBe(`Photo from the saved page ${PARENT}.\nIt shows a software screen or a control room.\nSoftware on the screen: DJI FlightHub 2.\nDescription: Operators at a video wall.\nText visible in the image: "Zone Antwerpen".`);
  });

  it("frames say where in the video they were taken", () => {
    expect(imageDescription(v({ description: "" }), { parentItemId: PARENT, frameClock: "0:42" }).split("\n")[0]).toBe(`Video frame at 0:42 from the saved video ${PARENT}.`);
  });

  it("titles", () => {
    expect(imageTitle(v({}), "Politie Hasselt test drone", null)).toBe("Photo (Dock): Politie Hasselt test drone");
    expect(imageTitle(v({ kind: "screen" }), "Video", "1:02")).toBe("Video frame 1:02 (Screen): Video");
  });
});

describe("safeFreeText", () => {
  it.each([
    ["A white box on a roof.", "A white box on a roof."],
    ["A dock on the roof.", null],
    ["Drone in a box on the station.", null],
    ["Skydio logo on the wall.", null],
    ["", null],
  ])("%s → %s", (text, want) => expect(safeFreeText(text, v({ dockVendor: "DJI", dockModel: "DJI Dock 3" }))).toBe(want));

  it("the identified maker may appear", () => {
    expect(safeFreeText("DJI logo on the lid.", v({}))).toBe("DJI logo on the lid.");
  });
});

describe("vision schemas", () => {
  it("the strict JSON Schema lists every field as required", () => {
    expect((VISION_JSON_SCHEMA.required as string[]).sort()).toEqual(Object.keys(visionOutputSchema.shape).sort());
  });
  it("rejects an unknown kind", () => {
    expect(visionOutputSchema.safeParse({ ...base, kind: "car" }).success).toBe(false);
  });
});
