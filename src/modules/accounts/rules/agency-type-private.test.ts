import { describe, expect, it } from "vitest";
import { AGENCY_TYPES, isPrivateSecurityType, PRIVATE_SECURITY_TYPES, suggestAgencyType } from "./agency-type";
import { DEFAULT_SCORING_PARAMS, LEVEL_OF_TYPE } from "./fit-intent";

// S-local-102 (owner decision 27): private security types.
describe("private security types", () => {
  it("are all agency types", () => {
    for (const t of PRIVATE_SECURITY_TYPES) expect(AGENCY_TYPES).toContain(t);
  });
  it.each([
    ["security_guarding", true],
    ["fire_and_security", true],
    ["police_local", false],
    [null, false],
  ] as const)("isPrivateSecurityType(%s) → %s", (t, want) => {
    expect(isPrivateSecurityType(t)).toBe(want);
  });
  it("every type has segment points and a level", () => {
    for (const t of PRIVATE_SECURITY_TYPES) {
      expect(DEFAULT_SCORING_PARAMS.segmentPoints[t]).toBeGreaterThan(0);
      expect(LEVEL_OF_TYPE[t]).toBe("national");
    }
  });
});

describe("suggestAgencyType for private security names", () => {
  it.each([
    ["Securitas Belgium", "security_guarding"],
    ["G4S Secure Solutions Netherlands", "security_guarding"],
    ["Prosegur España", "security_guarding"],
    ["Kötter Sicherheitsdienst", "security_guarding"],
    ["Nimo Drone Security", "drone_security_operator"],
    ["ICTS Aviation Security", "aviation_security"],
    ["Chubb Fire & Security", "fire_and_security"],
    ["Securiton Sicherheitstechnik", "security_integrator"],
    ["Protec Télésurveillance", "security_monitoring"],
    // A public body's own words always win.
    ["Ministry of Security of Bosnia and Herzegovina", null],
    ["Federal Office for Customs and Border Security", "customs"],
    ["Brussels Police", "police_local"],
  ] as const)("%s → %s", (name, want) => {
    const got = suggestAgencyType(name)?.type ?? null;
    if (want === null) expect(got === null || !isPrivateSecurityType(got)).toBe(true);
    else expect(got).toBe(want);
  });
});
