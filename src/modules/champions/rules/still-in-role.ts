import { isWithinMonths } from "@/shared/time";

/**
 * FR-CHAMP-6 / NFR-3: before a brief is Ready, the champion's employment must
 * be current and have `last_verified_at` within 12 months. The threshold is
 * OPEN, so it is a `rule_version` param. `last_verified_at` lives on
 * `employment`, never on `champion` (G.2 v0.2.2).
 * Mirrored in SQL by set_brief_ready() (parity-tested).
 */

export type StillInRoleParams = {
  /** Months since `last_verified_at` before verification goes stale. [OPEN] */
  months: number;
};

export const DEFAULT_STILL_IN_ROLE_PARAMS: StillInRoleParams = { months: 12 };

export type StillInRoleResult =
  | { ok: true }
  | { ok: false; code: "employment_ended" | "never_verified" | "verification_stale"; message: string };

export function checkStillInRole(input: {
  employment: { endDate: Date | null; lastVerifiedAt: Date | null };
  now: Date;
  months?: number;
}): StillInRoleResult {
  const months = input.months ?? DEFAULT_STILL_IN_ROLE_PARAMS.months;
  const { endDate, lastVerifiedAt } = input.employment;

  if (endDate !== null && endDate.getTime() <= input.now.getTime()) {
    return { ok: false, code: "employment_ended", message: "The champion's employment has ended." };
  }
  if (lastVerifiedAt === null) {
    return { ok: false, code: "never_verified", message: "The champion's employment has never been verified." };
  }
  if (!isWithinMonths(lastVerifiedAt, input.now, months)) {
    return {
      ok: false,
      code: "verification_stale",
      message: `The champion's employment was last verified more than ${months} months ago.`,
    };
  }
  return { ok: true };
}
