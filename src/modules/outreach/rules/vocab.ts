/** Outreach vocabularies (S-local-39). Screen words from the V7 boards. */

export const CAMPAIGN_STATUSES = ["draft", "ready", "running", "paused", "stopped"] as const;
export type CampaignStatus = (typeof CAMPAIGN_STATUSES)[number];
export const CAMPAIGN_STATUS_WORD: Record<CampaignStatus, string> = {
  draft: "Draft",
  ready: "Ready",
  running: "Running",
  paused: "Paused",
  stopped: "Stopped",
};

export const PLAYBOOK_STATUSES = ["draft", "ready"] as const;
export type PlaybookStatus = (typeof PLAYBOOK_STATUSES)[number];
export const PLAYBOOK_STATUS_WORD: Record<PlaybookStatus, string> = { draft: "draft", ready: "ready" };

export const RESOURCE_KINDS = ["report", "battlecard", "case_study"] as const;
export type ResourceKind = (typeof RESOURCE_KINDS)[number];
export const RESOURCE_KIND_WORD: Record<ResourceKind, string> = { report: "Report", battlecard: "Battlecard", case_study: "Case study" };

export const CAMPAIGNS_GET = ["latest", "not_sent"] as const;
export type CampaignsGet = (typeof CAMPAIGNS_GET)[number];
export const CAMPAIGNS_GET_WORD: Record<CampaignsGet, string> = { latest: "Always the latest", not_sent: "Not sent to contacts" };

export const RESOURCE_MAX_BYTES = 15 * 1024 * 1024;
/** Short file kind for the Kind column: "Report (PDF)". */
export function fileKind(fileName: string | null | undefined): string | null {
  const ext = fileName?.split(".").pop()?.toUpperCase();
  return ext && ext.length <= 5 && fileName?.includes(".") ? ext : null;
}

export const WIZARD_STEPS = ["Audience", "Playbook", "Schedule", "Review and launch"] as const;
