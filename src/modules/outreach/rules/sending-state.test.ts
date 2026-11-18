import { describe, expect, it } from "vitest";
import { sendingState, type SendingInput } from "./sending-state";

const base: SendingInput = { optedOut: false, hasValidEmail: true, euEea: false, gdprSignedOff: false };

describe("campaign contact sending state (S-local-39)", () => {
  it.each([
    ["valid email, outside the EU → ready", {}, "ready"],
    ["no valid email → needs an email", { hasValidEmail: false }, "needs_email"],
    ["opted out wins over everything", { optedOut: true, hasValidEmail: false, euEea: true }, "opted_out"],
    ["opted out with a valid email is never ready", { optedOut: true }, "opted_out"],
    ["EU contact without GDPR sign-off → blocked", { euEea: true }, "eu_blocked"],
    ["EU contact with GDPR sign-off → ready", { euEea: true, gdprSignedOff: true }, "ready"],
    ["EU contact without email → needs an email first", { euEea: true, hasValidEmail: false }, "needs_email"],
    ["saved contact, lines not approved → pending approval", { personalApproved: false }, "needs_approval"],
    ["saved contact, lines approved → ready", { personalApproved: true }, "ready"],
    ["no email beats unapproved lines", { hasValidEmail: false, personalApproved: false }, "needs_email"],
    ["GDPR block beats unapproved lines", { euEea: true, personalApproved: false }, "eu_blocked"],
  ] as const)("%s", (_name, over, want) => {
    expect(sendingState({ ...base, ...over })).toBe(want);
  });
});
