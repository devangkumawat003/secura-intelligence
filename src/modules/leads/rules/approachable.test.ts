import { describe, expect, it } from "vitest";
import { checkApproachable, type ApproachableInput } from "./approachable";

const now = new Date("2026-10-29T00:00:00Z");
const d = (iso: string) => new Date(iso);

/** An approachable champion; override one field per row. */
function base(over: Partial<ApproachableInput> = {}): ApproachableInput {
  return {
    championStatus: "candidate",
    emails: [{ email: "chief@pd.example.gov", status: "valid", suppressed: false }],
    employment: { endDate: null, lastVerifiedAt: d("2026-06-01T00:00:00Z") },
    accountSuppressed: false,
    now,
    ...over,
  };
}

describe("9.12 We can approach: champion status Candidate or higher", () => {
  it.each([
    ["candidate", true],
    ["engaged", true],
    ["champion", true],
    ["lost", false],
  ] as const)("%s → approachable %s", (status, expected) => {
    const result = checkApproachable(base({ championStatus: status }));
    expect(result.approachable).toBe(expected);
    if (!expected) expect(result.reasons).toEqual(["champion_lost"]);
  });
});

describe("9.12 We can approach: a valid, unsuppressed person_email", () => {
  it.each([
    ["valid → counts", [{ email: "a@x.gov", status: "valid", suppressed: false }], "a@x.gov"],
    ["risky → does not count", [{ email: "a@x.gov", status: "risky", suppressed: false }], null],
    ["bounced → does not count", [{ email: "a@x.gov", status: "bounced", suppressed: false }], null],
    ["valid but suppressed (opt-out) → does not count", [{ email: "a@x.gov", status: "valid", suppressed: true }], null],
    ["no email at all", [], null],
    [
      "bounced first, valid second → the valid one is used",
      [
        { email: "old@x.gov", status: "bounced", suppressed: false },
        { email: "new@x.gov", status: "valid", suppressed: false },
      ],
      "new@x.gov",
    ],
    [
      "suppressed valid first, unsuppressed valid second → the second",
      [
        { email: "a@x.gov", status: "valid", suppressed: true },
        { email: "b@x.gov", status: "valid", suppressed: false },
      ],
      "b@x.gov",
    ],
  ] as const)("%s", (_c, emails, expected) => {
    const result = checkApproachable(base({ emails: [...emails] }));
    expect(result.email).toBe(expected);
    expect(result.approachable).toBe(expected !== null);
    if (expected === null) expect(result.reasons).toEqual(["no_valid_email"]);
  });
});

describe("9.12 We can approach: employment verified within 12 months", () => {
  it.each([
    ["verified 5 months ago", { endDate: null, lastVerifiedAt: d("2026-05-29T00:00:00Z") }, []],
    ["verified exactly 12 months ago", { endDate: null, lastVerifiedAt: d("2025-10-29T00:00:00Z") }, []],
    ["verified 13 months ago", { endDate: null, lastVerifiedAt: d("2025-09-29T00:00:00Z") }, ["not_verified_recently"]],
    ["never verified", { endDate: null, lastVerifiedAt: null }, ["not_verified_recently"]],
    ["no employment row", null, ["not_verified_recently"]],
    [
      "employment ended last month",
      { endDate: d("2026-09-30T00:00:00Z"), lastVerifiedAt: d("2026-06-01T00:00:00Z") },
      ["employment_ended"],
    ],
    [
      "end date in the future (notice period) → still approachable",
      { endDate: d("2027-01-31T00:00:00Z"), lastVerifiedAt: d("2026-06-01T00:00:00Z") },
      [],
    ],
  ] as const)("%s", (_c, employment, reasons) => {
    const result = checkApproachable(base({ employment }));
    expect(result.reasons).toEqual(reasons);
    expect(result.approachable).toBe(reasons.length === 0);
  });

  it("verifiedWithinMonths comes from rule_version params", () => {
    const employment = { endDate: null, lastVerifiedAt: d("2026-03-01T00:00:00Z") };
    expect(checkApproachable(base({ employment, params: { verifiedWithinMonths: 6 } })).approachable).toBe(false);
  });
});

describe("9.12 We can approach: agency not in v_suppression_effective", () => {
  it("account suppressed → not approachable", () => {
    const result = checkApproachable(base({ accountSuppressed: true }));
    expect(result.approachable).toBe(false);
    expect(result.reasons).toEqual(["account_suppressed"]);
    expect(result.email).toBe("chief@pd.example.gov");
  });
});

describe("every failing condition is reported", () => {
  it("lost, bounced, stale and suppressed together", () => {
    const result = checkApproachable(
      base({
        championStatus: "lost",
        emails: [{ email: "a@x.gov", status: "bounced", suppressed: false }],
        employment: { endDate: d("2025-01-01T00:00:00Z"), lastVerifiedAt: d("2024-01-01T00:00:00Z") },
        accountSuppressed: true,
      }),
    );
    expect(result.reasons).toEqual([
      "champion_lost",
      "no_valid_email",
      "employment_ended",
      "not_verified_recently",
      "account_suppressed",
    ]);
  });
});
