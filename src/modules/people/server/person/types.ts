/**
 * View models for the person page. Plain, serialisable data; dates are
 * pre-formatted on the server. Client-safe (no server imports).
 */
import type { LevelSource, SeniorityLevel as Level } from "../../rules";
import type { JobCheck } from "./format";

/** Seniority levels (DB CHECK on employment.seniority_level). */
export { SENIORITY_LEVELS as LEVELS } from "../../rules";
export type { Level };

/** Where a level came from (DB CHECK on employment.seniority_source). */
export { LEVEL_SOURCES } from "../../rules";
export type { LevelSource };

/** Work email status (DB CHECK on person_email.status). */
export const EMAIL_STATUSES = ["valid", "risky", "bounced"] as const;
export type EmailStatus = (typeof EMAIL_STATUSES)[number];

export type PersonCore = {
  id: string;
  name: string;
  nativeName: string | null;
  countryCode: string | null;
  countryName: string | null;
};

export type PersonLookup =
  | { status: "found"; person: PersonCore }
  | { status: "merged"; winnerId: string }
  | { status: "not_found" };

export type JobView = {
  id: string;
  accountId: string;
  accountName: string;
  title: string | null;
  titleNative: string | null;
  unit: string | null;
  startDate: string | null;
  endDate: string | null;
  period: string;
  endedOn: string | null;
  isCurrent: boolean;
  level: Level | null;
  levelSource: LevelSource | null;
  lastChecked: string | null;
  check: JobCheck;
  checkWarning: string | null;
};

export type EmailView = {
  id: string;
  email: string;
  status: EmailStatus;
  checkedOn: string | null;
};

export type PersonFactView = {
  id: string;
  sentence: string;
  confidence: "verified" | "likely" | "single_weak_source" | "sources_disagree";
  computed: "verified" | "likely" | "single_weak_source" | "sources_disagree";
  isManual: boolean;
  disputed: boolean;
  when: string | null;
};

export type OrganisationOption = { id: string; name: string; detail: string | null };

export type PersonActionResult = { ok: true; message: string } | { ok: false; message: string };
