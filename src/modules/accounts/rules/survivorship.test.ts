import { describe, expect, it } from "vitest";
import { canWriteField, pickSurvivor, type FieldCandidate } from "./survivorship";

const at = (iso: string) => new Date(iso);

describe("FR-ACCT-10 survivorship: manual > Primary > Strong > Weak > most recent", () => {
  it("a manual edit wins over a newer Primary source", () => {
    const candidates: FieldCandidate<string>[] = [
      { value: "Guarda Regional do Tejo", origin: "manual", observedAt: at("2026-01-01T00:00:00Z") },
      { value: "Tagus Guard", origin: "source", tier: "primary", observedAt: at("2026-09-01T00:00:00Z") },
    ];
    expect(pickSurvivor(candidates)?.value).toBe("Guarda Regional do Tejo");
  });

  it("Primary beats a newer Strong", () => {
    const candidates: FieldCandidate<string>[] = [
      { value: "A", origin: "source", tier: "primary", observedAt: at("2025-01-01T00:00:00Z") },
      { value: "B", origin: "source", tier: "strong", observedAt: at("2026-09-01T00:00:00Z") },
    ];
    expect(pickSurvivor(candidates)?.value).toBe("A");
  });

  it("Strong beats a newer Weak", () => {
    const candidates: FieldCandidate<string>[] = [
      { value: "A", origin: "source", tier: "strong", observedAt: at("2025-01-01T00:00:00Z") },
      { value: "B", origin: "source", tier: "weak", observedAt: at("2026-09-01T00:00:00Z") },
    ];
    expect(pickSurvivor(candidates)?.value).toBe("A");
  });

  it("same tier → most recent wins", () => {
    const candidates: FieldCandidate<string>[] = [
      { value: "old", origin: "source", tier: "strong", observedAt: at("2025-01-01T00:00:00Z") },
      { value: "new", origin: "source", tier: "strong", observedAt: at("2026-01-01T00:00:00Z") },
    ];
    expect(pickSurvivor(candidates)?.value).toBe("new");
  });

  it("no candidates → null", () => expect(pickSurvivor([])).toBeNull());
});

describe("G.4 locked fields", () => {
  it.each([
    ["job cannot overwrite a locked field", { field: "domain", lockedFields: ["domain"], actorIsPerson: false }, false],
    ["job can write an unlocked field", { field: "domain", lockedFields: ["native_name"], actorIsPerson: false }, true],
    ["a person can always write", { field: "domain", lockedFields: ["domain"], actorIsPerson: true }, true],
  ])("%s", (_c, input, expected) => {
    expect(canWriteField(input)).toBe(expected);
  });
});
