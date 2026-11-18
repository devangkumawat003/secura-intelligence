import { describe, expect, it } from "vitest";
import { crmNameKey } from "./name-key";

// S-local-61: CRM names match an agency alias on this key.
describe("crmNameKey (S-local-61)", () => {
  const same: Array<[string, string]> = [
    ["PZ Westkust", "Politiezone Westkust"],
    ["Police of Cyprus", "Cyprus Police"],
    ["MOI Qatar", "Ministry of Interior Qatar"],
    ["Police zone Westkust (5461)", "police zone westkust"],
    ["HVZ Zuid-West Limburg", "Hulpverleningszone Zuid West Limburg"],
    ["Préfecture de Police", "prefecture police"],
  ];
  it.each(same)("%s = %s", (a, b) => {
    expect(crmNameKey(a)).toBe(crmNameKey(b));
  });

  const different: Array<[string, string]> = [
    ["PZ Westkust", "PZ CARMA"],
    ["Cyprus Police", "Cyprus Fire Service"],
  ];
  it.each(different)("%s ≠ %s", (a, b) => {
    expect(crmNameKey(a)).not.toBe(crmNameKey(b));
  });

  it("keeps non-Latin letters", () => {
    expect(crmNameKey("Αστυνομία Κύπρου")).toBe("αστυνομια κυπρου");
  });

  it("is null when nothing is left", () => {
    expect(crmNameKey("  (12) - of ")).toBeNull();
    expect(crmNameKey(null)).toBeNull();
  });
});
