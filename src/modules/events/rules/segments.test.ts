import { describe, expect, it } from "vitest";
import { accountSegment, effectiveSegments, seriesSegments } from "./segments";

describe("S-local-106 accountSegment", () => {
  it.each([
    ["agency → DFR", { kind: "agency", agencyType: "police" }, "dfr"],
    ["agency, no type → DFR", { kind: "agency", agencyType: null }, "dfr"],
    ["parent_body, public → DFR", { kind: "parent_body", agencyType: "ministry" }, "dfr"],
    ["parent_body, security type → SSP", { kind: "parent_body", agencyType: "security_guarding" }, "ssp"],
    ["enterprise → SSP", { kind: "enterprise", agencyType: "security_monitoring" }, "ssp"],
    ["enterprise, no type → SSP", { kind: "enterprise", agencyType: null }, "ssp"],
    ["vendor → none", { kind: "vendor", agencyType: null }, null],
    ["si → none", { kind: "si", agencyType: null }, null],
    ["dsp → none", { kind: "dsp", agencyType: null }, null],
    ["association → none", { kind: "association", agencyType: null }, null],
  ] as const)("%s", (_n, a, want) => expect(accountSegment(a)).toBe(want));
});

describe("S-local-106 seriesSegments", () => {
  it.each([
    ["nothing present → no tag", [], []],
    ["only agencies → DFR", [{ kind: "agency", agencyType: "fire" }, { kind: "agency", agencyType: "police" }], ["dfr"]],
    ["only a security firm → SSP", [{ kind: "enterprise", agencyType: "security_guarding" }], ["ssp"]],
    ["both kinds → DFR and SSP", [{ kind: "enterprise", agencyType: null }, { kind: "agency", agencyType: "police" }], ["dfr", "ssp"]],
    ["only vendors → no tag", [{ kind: "vendor", agencyType: null }], []],
  ] as const)("%s", (_n, accs, want) => expect(seriesSegments(accs)).toEqual(want));
});

describe("S-local-106 effectiveSegments", () => {
  it.each([
    ["not set by hand → the accounts", null, ["dfr"], ["dfr"]],
    ["set by hand wins", ["ssp"], ["dfr"], ["ssp"]],
    ["set by hand to no tag wins", [], ["dfr", "ssp"], []],
    ["nothing anywhere → no tag", null, [], []],
  ] as const)("%s", (_n, hand, auto, want) => expect(effectiveSegments(hand, auto)).toEqual(want));
});
