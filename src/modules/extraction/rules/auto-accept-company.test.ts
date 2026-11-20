import { describe, expect, it } from "vitest";
import { autoAcceptsAccount } from "./auto-accept";

// S-local-102 (owner decision 27): which accounts the Auto-accept job may accept suggestions for.
describe("autoAcceptsAccount", () => {
  it.each([
    ["agency", null, true],
    ["agency", "police_local", true],
    ["parent_body", null, true],
    ["enterprise", "security_guarding", true],
    ["enterprise", "security_monitoring", true],
    ["enterprise", "drone_security_operator", true],
    ["enterprise", "aviation_security", true],
    ["enterprise", "close_protection", true],
    // Integrators and fire and security firms sell docks to clients: a person decides.
    ["enterprise", "security_integrator", false],
    ["enterprise", "fire_and_security", false],
    ["enterprise", null, false],
    ["vendor", null, false],
    ["si", "security_guarding", false],
    ["other", null, false],
  ] as const)("%s / %s → %s", (kind, type, want) => {
    expect(autoAcceptsAccount(kind, type)).toBe(want);
  });
});
