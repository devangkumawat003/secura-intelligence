import { describe, expect, it } from "vitest";
import { isAllowedEmail } from "./email-domain";

describe("isAllowedEmail (NFR-9 company domain only)", () => {
  it.each([
    ["company email", "bhim@flytbase.com", true],
    ["mixed case domain", "Bhim@FlytBase.COM", true],
    ["other domain", "someone@gmail.com", false],
    ["subdomain is not the domain", "x@mail.flytbase.com", false],
    ["look-alike suffix", "x@notflytbase.com", false],
    ["domain inside local part", "flytbase.com@evil.com", false],
    ["no @", "flytbase.com", false],
    ["empty local part", "@flytbase.com", false],
    ["trailing @", "bhim@", false],
    ["empty", "", false],
    ["null", null, false],
    ["undefined", undefined, false],
  ])("%s → %s", (_case, email, expected) => {
    expect(isAllowedEmail(email, "flytbase.com")).toBe(expected);
  });
});
