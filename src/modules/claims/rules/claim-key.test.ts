import { describe, expect, it } from "vitest";
import { claimKey, isStaleStage } from "./claim-key";

const base = {
  subjectAccountId: "acc-002",
  program: "dfr" as const,
  claimType: "stage" as const,
  datePrecision: "day" as const,
};

describe("9.4 claim key = account + program + claim type + event month", () => {
  it("builds the key from the event month", () => {
    expect(claimKey({ ...base, eventDate: new Date("2026-05-14T00:00:00Z") })).toBe("acc-002|dfr|stage|2026-05");
  });

  it("two pilots at one agency in the same month share a key (merge is only suggested)", () => {
    const a = claimKey({ ...base, eventDate: new Date("2026-05-01T00:00:00Z") });
    const b = claimKey({ ...base, eventDate: new Date("2026-05-30T00:00:00Z") });
    expect(a).toBe(b);
  });

  it.each([
    ["different month", { eventDate: new Date("2026-06-01T00:00:00Z") }],
    ["different claim type", { claimType: "tender" as const, eventDate: new Date("2026-05-01T00:00:00Z") }],
    ["different account", { subjectAccountId: "acc-003", eventDate: new Date("2026-05-01T00:00:00Z") }],
  ])("%s → different key", (_c, change) => {
    const a = claimKey({ ...base, eventDate: new Date("2026-05-01T00:00:00Z") });
    expect(claimKey({ ...base, ...change })).not.toBe(a);
  });

  it("year precision keys on the year", () => {
    expect(claimKey({ ...base, datePrecision: "year", eventDate: new Date("2026-01-01T00:00:00Z") })).toBe(
      "acc-002|dfr|stage|2026",
    );
  });

  it("a person-only claim has no key", () => {
    expect(claimKey({ ...base, subjectAccountId: null, eventDate: new Date() })).toBeNull();
  });
});

describe("9.5 freshness: Deployed with no evidence newer than 12 months is stale", () => {
  const now = new Date("2026-10-29T00:00:00Z");
  it.each([
    ["Deployed, evidence 13 months old → stale", "deployed", "2025-09-01T00:00:00Z", true],
    ["Deployed, evidence 2 months old → fresh", "deployed", "2026-08-15T00:00:00Z", false],
    ["Deployed, no evidence date → stale", "deployed", null, true],
    ["Pilot, old evidence → not checked by this rule", "pilot", "2020-01-01T00:00:00Z", false],
  ] as const)("%s", (_c, stage, latest, expected) => {
    expect(isStaleStage({ stage, latestEvidenceAt: latest ? new Date(latest) : null, now })).toBe(expected);
  });

  it("threshold comes from params", () => {
    expect(
      isStaleStage({ stage: "deployed", latestEvidenceAt: new Date("2026-03-01T00:00:00Z"), now, staleAfterMonths: 6 }),
    ).toBe(true);
  });
});
