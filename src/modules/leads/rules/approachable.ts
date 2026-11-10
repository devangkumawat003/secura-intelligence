import { isWithinMonths } from "@/shared/time";
import type { ChampionStatusInput, EmailStatusInput } from "./vocab";

/**
 * Glossary "Approachable" and rule 9.12 "We can approach" (v0.3): a champion
 * with status Candidate or higher (Lost is not), a `person_email` with status
 * valid, employment `last_verified_at` within 12 months, and neither the
 * agency nor the email in `v_suppression_effective`.
 * - A risky or bounced email does not count; a valid but suppressed one doesn't either.
 * - Employment that has ended (end date on or before `now`) is not approachable.
 * - Every failing condition is reported, so the Leads page can say why.
 */

export type ApproachableParams = {
  /** Employment must be verified within this many months (9.12, FR-CHAMP-6). */
  verifiedWithinMonths: number;
};

export const DEFAULT_APPROACHABLE_PARAMS: ApproachableParams = { verifiedWithinMonths: 12 };

export type ApproachableInput = {
  championStatus: ChampionStatusInput;
  emails: Array<{ email: string; status: EmailStatusInput; suppressed: boolean }>;
  employment: { endDate: Date | null; lastVerifiedAt: Date | null } | null;
  /** The agency is in `v_suppression_effective` for this program (9.9). */
  accountSuppressed: boolean;
  now: Date;
  params?: ApproachableParams;
};

export const NOT_APPROACHABLE_REASONS = [
  "champion_lost",
  "no_valid_email",
  "employment_ended",
  "not_verified_recently",
  "account_suppressed",
] as const;
export type NotApproachableReason = (typeof NOT_APPROACHABLE_REASONS)[number];

export type ApproachableResult = {
  approachable: boolean;
  reasons: NotApproachableReason[];
  /** First valid, unsuppressed address; null when there is none. */
  email: string | null;
};

export function checkApproachable(input: ApproachableInput): ApproachableResult {
  const params = input.params ?? DEFAULT_APPROACHABLE_PARAMS;
  const reasons: NotApproachableReason[] = [];

  if (input.championStatus === "lost") reasons.push("champion_lost");

  const usable = input.emails.find((e) => e.status === "valid" && !e.suppressed);
  if (!usable) reasons.push("no_valid_email");

  const { employment } = input;
  if (employment?.endDate && employment.endDate.getTime() <= input.now.getTime()) {
    reasons.push("employment_ended");
  }
  if (
    !employment?.lastVerifiedAt ||
    !isWithinMonths(employment.lastVerifiedAt, input.now, params.verifiedWithinMonths)
  ) {
    reasons.push("not_verified_recently");
  }

  if (input.accountSuppressed) reasons.push("account_suppressed");

  return { approachable: reasons.length === 0, reasons, email: usable?.email ?? null };
}
