/**
 * "Before launch" checks (V7_CampaignStep4). Launch stays off until every check
 * passes. lemlist is never connected in this build (owner decision 1: sending is
 * on hold), so Launch is always blocked.
 */
export const LEMLIST_CONNECTED = false as const;

export type BeforeLaunchInput = {
  playbookSaved: boolean;
  audiencePicked: boolean;
  contacts: number;
  contactsWithEmail: number;
  /** Contacts at accounts in the EU or EEA. */
  euContacts: number;
  gdprSignedOff: boolean;
  lemlistConnected?: boolean;
};

export type CheckKey = "playbook" | "audience" | "emails" | "lemlist" | "gdpr";
export type LaunchCheck = { key: CheckKey; label: string; status: string; passed: boolean };

export function beforeLaunchChecks(i: BeforeLaunchInput): LaunchCheck[] {
  const lemlist = i.lemlistConnected ?? LEMLIST_CONNECTED;
  return [
    { key: "playbook", label: "Playbook written and saved", status: i.playbookSaved ? "Done" : "Not done", passed: i.playbookSaved },
    { key: "audience", label: "Audience picked", status: i.audiencePicked ? "Done" : "Not done", passed: i.audiencePicked },
    {
      key: "emails",
      label: "Contacts with a verified work email",
      status: `${i.contactsWithEmail} of ${i.contacts}`,
      passed: i.contactsWithEmail > 0,
    },
    { key: "lemlist", label: "lemlist connected", status: lemlist ? "Connected" : "Not connected", passed: lemlist },
    {
      key: "gdpr",
      label: "GDPR legal sign-off for EU and EEA contacts",
      status: i.gdprSignedOff ? "Recorded" : i.euContacts === 0 ? "Not needed" : "Not recorded",
      passed: i.gdprSignedOff || i.euContacts === 0,
    },
  ];
}

export function canLaunch(checks: LaunchCheck[]): boolean {
  return checks.every((c) => c.passed);
}
