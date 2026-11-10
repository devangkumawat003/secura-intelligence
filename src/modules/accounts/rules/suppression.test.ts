import { describe, expect, it } from "vitest";
import { checkSuppression, defaultExpiry, emailHash, type SuppressionRow } from "./suppression";

const now = new Date("2026-10-29T00:00:00Z");
const row = (r: Partial<SuppressionRow> & Pick<SuppressionRow, "reason">): SuppressionRow => ({
  accountId: null,
  email: null,
  emailHash: null,
  expiresAt: null,
  ...r,
});
const check = (rows: SuppressionRow[], extra: Partial<Parameters<typeof checkSuppression>[0]> = {}) =>
  checkSuppression({ accountId: "acc-1", email: "maria@grt.pt", rows, openLeadAccountIds: new Set(), now, ...extra });

describe("9.9 suppression: never brief Ready for these", () => {
  it.each([
    ["existing customer", row({ reason: "customer", accountId: "acc-1", expiresAt: new Date("2027-01-01T00:00:00Z") })],
    ["open deal", row({ reason: "open_deal", accountId: "acc-1", expiresAt: new Date("2027-01-01T00:00:00Z") })],
    ["do-not-contact agency", row({ reason: "do_not_contact", accountId: "acc-1" })],
    ["opted-out email", row({ reason: "opt_out", email: "Maria@GRT.pt" })],
  ])("%s → suppressed", (_c, r) => {
    expect(check([r]).suppressed).toBe(true);
  });

  it("an open Secura lead in the same program suppresses the agency", () => {
    expect(check([], { openLeadAccountIds: new Set(["acc-1"]) }).reasons).toEqual(["open_lead"]);
  });

  it("the brief's own lead does not suppress itself", () => {
    expect(check([], { openLeadAccountIds: new Set(["acc-1"]), ownLeadAccountId: "acc-1" }).suppressed).toBe(false);
  });

  it("an opt-out survives erasure through the email hash", () => {
    const erased = row({ reason: "opt_out", emailHash: emailHash("maria@grt.pt") });
    expect(check([erased]).reasons).toEqual(["opt_out"]);
  });

  it("an expired customer row no longer suppresses (must be re-checked)", () => {
    const expired = row({ reason: "customer", accountId: "acc-1", expiresAt: new Date("2026-10-01T00:00:00Z") });
    expect(check([expired]).suppressed).toBe(false);
  });

  it("other agencies and emails are not affected", () => {
    const other = row({ reason: "do_not_contact", accountId: "acc-9", email: "x@y.com" });
    expect(check([other]).suppressed).toBe(false);
  });
});

describe("customer and open-deal rows expire after 90 days (PROPOSED)", () => {
  const verified = new Date("2026-01-01T00:00:00Z");
  it.each([
    ["customer", "2026-04-01T00:00:00.000Z"],
    ["open_deal", "2026-04-01T00:00:00.000Z"],
    ["do_not_contact", null],
    ["opt_out", null],
  ] as const)("%s → expires %s", (reason, expected) => {
    expect(defaultExpiry(reason, verified)?.toISOString() ?? null).toBe(expected);
  });
});

describe("emailHash", () => {
  it("is case- and whitespace-insensitive", () => {
    expect(emailHash(" Maria@GRT.pt ")).toBe(emailHash("maria@grt.pt"));
  });
});
