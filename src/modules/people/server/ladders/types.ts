import type { LadderStatus, SeniorityLevel } from "../../rules";

/** A rank list as the Settings › Rank lists screen shows it (plain props). */
export type LadderView = {
  id: string;
  countryCode: string;
  countryName: string;
  agencyType: string | null;
  name: string;
  status: LadderStatus;
  sources: string[];
  notes: string | null;
  approvedOn: string | null;
  updatedOn: string;
  steps: Array<{
    id: string;
    rankTitle: string;
    rankTitleEn: string | null;
    aliases: string[];
    level: SeniorityLevel;
  }>;
};

export type LadderActionResult =
  | { ok: true; message: string; ladderId?: string }
  | { ok: false; message: string; fieldErrors?: Record<string, string> };
