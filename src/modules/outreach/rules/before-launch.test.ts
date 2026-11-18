import { describe, expect, it } from "vitest";
import { beforeLaunchChecks, canLaunch, type BeforeLaunchInput } from "./before-launch";

const ok: BeforeLaunchInput = { playbookSaved: true, audiencePicked: true, contacts: 3, contactsWithEmail: 2, euContacts: 3, gdprSignedOff: true };
const status = (i: BeforeLaunchInput) => Object.fromEntries(beforeLaunchChecks(i).map((c) => [c.key, [c.status, c.passed]]));

describe("Before launch (V7_CampaignStep4)", () => {
  it.each([
    ["board example: no emails, no lemlist, no sign-off", { contactsWithEmail: 0, gdprSignedOff: false }, { emails: ["0 of 3", false], lemlist: ["Not connected", false], gdpr: ["Not recorded", false] }],
    ["no playbook yet", { playbookSaved: false }, { playbook: ["Not done", false] }],
    ["no audience yet", { audiencePicked: false }, { audience: ["Not done", false] }],
    ["no EU contacts: GDPR not needed", { euContacts: 0, gdprSignedOff: false }, { gdpr: ["Not needed", true] }],
    ["sign-off recorded", {}, { gdpr: ["Recorded", true], emails: ["2 of 3", true] }],
  ] as const)("%s", (_n, over, want) => {
    expect(status({ ...ok, ...over })).toMatchObject(want);
  });

  it("Launch is always blocked: lemlist is never connected in this build", () => {
    expect(canLaunch(beforeLaunchChecks(ok))).toBe(false);
  });
  it("would pass only when every check passes", () => {
    expect(canLaunch(beforeLaunchChecks({ ...ok, lemlistConnected: true }))).toBe(true);
    expect(canLaunch(beforeLaunchChecks({ ...ok, lemlistConnected: true, contactsWithEmail: 0 }))).toBe(false);
  });
});
