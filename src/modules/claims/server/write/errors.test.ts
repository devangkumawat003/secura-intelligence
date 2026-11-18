import { describe, expect, it } from "vitest";
import { claimDbMessage, draftClaimKey, parseIsoDay, sanitizeSearch } from "./errors";

const ACC = "11111111-1111-4111-8111-111111111111";

describe("claimDbMessage", () => {
  it.each([
    ["42501", "permission denied", "You don't have permission to do this."],
    ["23505", "duplicate key value", "This page is already proof for that fact."],
    ["P0001", "an override needs a reason", "an override needs a reason"],
    ["P0002", "claim not found", "claim not found"],
  ])("code %s → plain words", (code, message, expected) => {
    expect(claimDbMessage({ code, message }, "Failed")).toBe(expected);
  });

  it("unknown codes keep the fallback, never the raw message", () => {
    expect(claimDbMessage({ code: "XX000", message: "boom" }, "The claim could not be saved")).toBe("The claim could not be saved. Try again.");
    expect(claimDbMessage({ code: "23514", message: 'new row violates check constraint "claim_value_check"' }, "Failed")).toBe(
      "One of the values is not allowed. Check the fields and try again.",
    );
    expect(claimDbMessage({ code: "57014", message: "canceling statement due to statement timeout" }, "Failed")).toBe("This took too long. Try again.");
  });
});

describe("parseIsoDay", () => {
  it.each([
    ["2026-05-14", "2026-05-14T00:00:00.000Z"],
    ["2026-02-30", null],
    ["2026-5-14", null],
    ["", null],
  ])("%s", (input, expected) => {
    expect(parseIsoDay(input)?.toISOString() ?? null).toBe(expected);
  });
});

describe("draftClaimKey (rule 9.4)", () => {
  it.each([
    ["day precision keys on the month", ACC, "2026-05-14", "day", `${ACC}|dfr|dock_deployment|2026-05`],
    ["month precision keys on the month", ACC, "2026-05-01", "month", `${ACC}|dfr|dock_deployment|2026-05`],
    ["year precision keys on the year", ACC, "2026-01-01", "year", `${ACC}|dfr|dock_deployment|2026`],
    ["no organisation → no key", null, "2026-05-14", "day", null],
    ["no event date → no key", ACC, null, "day", null],
    ["invalid date → no key", ACC, "2026-13-01", "day", null],
  ] as const)("%s", (_case, account, date, precision, expected) => {
    expect(
      draftClaimKey({ subjectAccountId: account, claimType: "dock_deployment", eventDate: date, datePrecision: precision }),
    ).toBe(expected);
  });
});

describe("sanitizeSearch", () => {
  it("strips PostgREST filter syntax", () => {
    expect(sanitizeSearch(" Polícia, (Lisboa) 50% ")).toBe("Polícia Lisboa 50");
  });
});
