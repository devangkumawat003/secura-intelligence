import { describe, expect, it } from "vitest";
import { ladderDraftSchema, pickLadder, splitList } from "./ladder";

const L = (id: string, countryCode: string, agencyType: string | null, status = "approved") => ({ id, countryCode, agencyType, status });
const LADDERS = [
  L("pt-all", "PT", null),
  L("pt-fire", "PT", "fire"),
  L("pt-old", "PT", null, "retired"),
  L("es-draft", "ES", null, "draft"),
  L("fr-police", "FR", "police_national"),
];

describe("pickLadder: type-specific approved ladder, else country-wide", () => {
  it.each([
    ["type-specific ladder exists", "PT", "fire", "pt-fire"],
    ["no ladder for this type → country-wide", "PT", "police_local", "pt-all"],
    ["no agency type → country-wide", "PT", null, "pt-all"],
    ["lower-case country code", "pt", null, "pt-all"],
    ["only a draft → none", "ES", null, null],
    ["only a type-specific one, other type → none", "FR", "fire", null],
    ["type-specific one, same type", "FR", "police_national", "fr-police"],
    ["no country → none", null, "fire", null],
  ] as const)("%s", (_label, country, type, expected) => {
    expect(pickLadder(LADDERS, country, type)?.id ?? null).toBe(expected);
  });
});

describe("splitList", () => {
  it.each([
    ["a, b\nc", ["a", "b", "c"]],
    ["  ", []],
    ["Tenente; tenente ;Capitão", ["Tenente", "Capitão"]],
  ] as const)("%j", (input, expected) => {
    expect(splitList(input)).toEqual(expected);
  });
});

describe("ladderDraftSchema", () => {
  const base = {
    id: null,
    countryCode: "pt",
    agencyType: null,
    name: "GNR ranks",
    sources: ["https://www.gnr.pt/postos.aspx"],
    notes: "",
    steps: [{ rankTitle: " Coronel ", rankTitleEn: "", aliases: [], level: "command_staff" }],
  };

  it("normalises a good draft", () => {
    const r = ladderDraftSchema.parse(base);
    expect(r.countryCode).toBe("PT");
    expect(r.notes).toBeNull();
    expect(r.steps[0]).toEqual({ rankTitle: "Coronel", rankTitleEn: null, aliases: [], level: "command_staff" });
  });

  it.each([
    ["bad country", { countryCode: "Portugal" }],
    ["no ranks", { steps: [] }],
    ["blank name", { name: " " }],
    ["source not a web address", { sources: ["gnr.pt"] }],
    ["unknown level", { steps: [{ rankTitle: "X", rankTitleEn: null, aliases: [], level: "boss" }] }],
    ["blank rank title", { steps: [{ rankTitle: " ", rankTitleEn: null, aliases: [], level: "operator" }] }],
  ] as const)("rejects: %s", (_label, patch) => {
    expect(ladderDraftSchema.safeParse({ ...base, ...patch }).success).toBe(false);
  });
});
