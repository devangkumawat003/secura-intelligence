import type { PlaybookStep } from "../rules/playbook";
import type { Schedule } from "../rules/schedule";
import type { SendingState } from "../rules/sending-state";
import type { CampaignStatus, CampaignsGet, PlaybookStatus, ResourceKind } from "../rules/vocab";

export type OutreachActionResult = { ok: true; message?: string } | { ok: false; error: string };

export type GdprSignoff = { signedBy: string; signedOn: string; document: string; recordedAt: string };

export type AudienceRef =
  | { kind: "view"; id: string; name: string; archived: boolean }
  | { kind: "account"; id: string; name: string }
  | null;

export type CampaignRow = {
  id: string;
  name: string;
  status: CampaignStatus;
  audience: AudienceRef;
  audienceAccounts: number | null;
  playbook: { id: string; name: string } | null;
  /** Saved contacts on the campaign (not removed). */
  contacts: number;
  /** Distinct accounts of those contacts (decision 30: Campaigns › Accounts). */
  contactAccounts: number;
};

export type ContactRow = {
  personId: string;
  accountId: string;
  name: string;
  accountName: string;
  countryCode: string | null;
  email: string | null;
  state: SendingState;
};

/** A contact saved on a campaign, with the personal fields (V7-10, S-local-43). */
export type CampaignContactLines = ContactRow & {
  id: string;
  openingLine: string | null;
  whyNow: string | null;
  /** proposed = AI drafted, waiting for a person; approved = a person approved or wrote them. */
  personalStatus: "proposed" | "approved" | null;
  personalOrigin: "manual" | "ai" | null;
};

export type AudienceContacts = {
  accounts: number;
  /** True when the audience has more accounts than one campaign reads (500). */
  capped: boolean;
  contacts: ContactRow[];
  total: number;
  withEmail: number;
  euContacts: number;
  euCountries: string[];
  byState: Record<SendingState, number>;
};

export type CampaignDetail = {
  id: string;
  name: string;
  status: CampaignStatus;
  audience: AudienceRef;
  playbook: { id: string; name: string; version: number | null; steps: PlaybookStep[] } | null;
  versionMode: "latest" | "pinned";
  pinnedVersion: number | null;
  schedule: Schedule | null;
  sender: string | null;
};

export type PlaybookRow = {
  id: string;
  name: string;
  fits: string | null;
  fitsViewId: string | null;
  fitsViewName: string | null;
  status: PlaybookStatus;
  version: number | null;
  steps: PlaybookStep[];
  campaigns: number;
};

export type PlaybookVersionRow = { version: number; savedAt: string; savedBy: string | null };

export type PlaybookDetail = PlaybookRow & {
  talkingPoints: string | null;
  shownVersion: number | null;
  versions: PlaybookVersionRow[];
};

export type ResourceVersionRow = { version: number; fileName: string; fileType: string; sizeBytes: number; uploadedAt: string; uploadedBy: string | null; isLatest: boolean; id: string };

export type ResourceRow = {
  id: string;
  name: string;
  kind: ResourceKind;
  campaignsGet: CampaignsGet;
  latest: ResourceVersionRow | null;
  versions: ResourceVersionRow[];
  usedBy: number;
};

export type PreviewContact = { personId: string; name: string; accountName: string; values: Record<string, string | null> };
