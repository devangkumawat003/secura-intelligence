import { describe, expect, it } from "vitest";
import { checkApproachable, currentJob, type ApproachableInput, type JobRow } from "./approachable";

const now = new Date("2026-10-29T00:00:00Z");
const d = (iso: string) => new Date(iso);

/** An approachable champion; override one field per row. */
function base(over: Partial<ApproachableInput> = {}): ApproachableInput {
  return {
    contactStatus: "decision_maker",
    emails: [{ email: "chief@pd.example.gov", status: "valid", suppressed: false }],
    employment: { endDate: null, lastVerifiedAt: d("2026-06-01T00:00:00Z") },
    accountSuppressed: false,
    now,
    ...over,
  };
}

describe("9.12 We can approach: contact status Champion or Decision maker (S-local-33)", () => {
  it.each([
    ["champion", true],
    ["decision_maker", true],
    ["drone_advocate", false],
    ["not_relevant", false],
    [null, false],
  ] as const)("%s → approachable %s", (status, expected) => {
    const result = checkApproachable(base({ contactStatus: status }));
    expect(result.approachable).toBe(expected);
    if (!expected) expect(result.reasons).toEqual(["not_champion_or_decision_maker"]);
  });
});

describe("9.12 v2 We can approach: no email needed, an opted-out email blocks", () => {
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
    // Owner decision 25: no email needed; only an opted-out email blocks.
    const optedOut = emails.some((e) => e.suppressed);
    expect(result.reasons).toEqual(optedOut ? ["email_opted_out"] : []);
    expect(result.approachable).toBe(!optedOut);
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
  it("not relevant, bounced, stale and suppressed together", () => {
    const result = checkApproachable(
      base({
        contactStatus: "not_relevant",
        emails: [{ email: "a@x.gov", status: "bounced", suppressed: false }],
        employment: { endDate: d("2025-01-01T00:00:00Z"), lastVerifiedAt: d("2024-01-01T00:00:00Z") },
        accountSuppressed: true,
      }),
    );
    expect(result.reasons).toEqual([
      "not_champion_or_decision_maker",
      "employment_ended",
      "not_verified_recently",
      "account_suppressed",
    ]);
  });
});

describe("currentJob: the job lead_gate reads", () => {
  const job = (id: string, over: Partial<JobRow> = {}): JobRow => ({ id, personId: "p1", accountId: "a1", startDate: null, endDate: null, ...over });
  const who = { employmentId: null, personId: "p1", accountId: "a1" };
  it.each([
    ["the champion's own employment row wins", [job("j-old", { endDate: "2020-01-01" }), job("j-now")], { ...who, employmentId: "j-old" }, "j-old"],
    ["ongoing before ended, whatever the id order", [job("a-ended", { endDate: "2025-01-01", startDate: "2024-01-01" }), job("z-now", { startDate: "2019-01-01" })], who, "z-now"],
    ["two ongoing → the latest start", [job("j1", { startDate: "2019-01-01" }), job("j2", { startDate: "2023-05-01" })], who, "j2"],
    ["no start date sorts last", [job("j1"), job("j2", { startDate: "2010-01-01" })], who, "j2"],
    ["a job at another agency does not count", [job("j-other", { accountId: "a2" })], who, null],
    ["no jobs", [], who, null],
  ] as const)("%s", (_c, jobs, champion, expected) => {
    expect(currentJob([...jobs], champion)?.id ?? null).toBe(expected);
  });
});
