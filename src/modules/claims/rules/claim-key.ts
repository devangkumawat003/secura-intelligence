import { addMonths, isWithinMonths, monthKey } from "@/shared/time";
import type { ClaimType, DatePrecision, DfrStage, Program } from "./vocab";

/**
 * Rule 9.4: key = account + program + claim type + event month. A matching
 * key only SUGGESTS a merge; a person decides (FR-SIG-4). Claims about a
 * person with no subject account have no key. Year-precision dates key on
 * the year, since their month is unknown.
 */
export function claimKey(input: {
  subjectAccountId: string | null;
  program: Program;
  claimType: ClaimType;
  eventDate: Date;
  datePrecision: DatePrecision;
}): string | null {
  if (!input.subjectAccountId) return null;
  const period =
    input.datePrecision === "year" ? String(input.eventDate.getUTCFullYear()) : monthKey(input.eventDate);
  return [input.subjectAccountId, input.program, input.claimType, period].join("|");
}

/**
 * Rule 9.5: a Deployed stage with no evidence newer than `staleAfterMonths`
 * (12, PROPOSED) is stale and goes back to the queue for a re-check.
 */
export const DEFAULT_FRESHNESS_PARAMS = { staleAfterMonths: 12 };

export function isStaleStage(input: {
  stage: DfrStage;
  latestEvidenceAt: Date | null;
  now: Date;
  staleAfterMonths?: number;
}): boolean {
  if (input.stage !== "deployed") return false;
  if (!input.latestEvidenceAt) return true;
  const months = input.staleAfterMonths ?? DEFAULT_FRESHNESS_PARAMS.staleAfterMonths;
  return !isWithinMonths(input.latestEvidenceAt, input.now, months);
}

/** Date after which a Deployed stage becomes stale. */
export function staleAfter(latestEvidenceAt: Date, staleAfterMonths = 12): Date {
  return addMonths(latestEvidenceAt, staleAfterMonths);
}
