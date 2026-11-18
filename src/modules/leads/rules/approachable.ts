import { isWithinMonths } from "@/shared/time";
import type { ContactStatusInput, EmailStatusInput } from "./vocab";

/**
 * Glossary "Approachable" and rule 9.12 "We can approach" (V7, owner decision
 * 2 of 10 Nov 2026, S-local-33): a contact with contact status Champion or
 * Decision maker (Drone advocate, Not relevant and Not checked yet are not), employment `last_verified_at`
 * within 12 months, and neither the agency nor any of the contact's emails in `v_suppression_effective`.
 * - Owner decision 25 (17 Nov 2026): no email is needed; the email can be found later. An email that has opted
 *   out still blocks (`email_opted_out`). Parity: `lead_gate` / `v_lead_board` (S-local-55).
 * - Employment that has ended (end date on or before `now`) is not approachable.
 * - Every failing condition is reported, so the Leads page can say why.
 */

export type ApproachableParams = {
  /** Employment must be verified within this many months (9.12, FR-CHAMP-6). */
  verifiedWithinMonths: number;
};

export const DEFAULT_APPROACHABLE_PARAMS: ApproachableParams = { verifiedWithinMonths: 12 };

export type ApproachableInput = {
  contactStatus: ContactStatusInput;
  emails: Array<{ email: string; status: EmailStatusInput; suppressed: boolean }>;
  employment: { endDate: Date | null; lastVerifiedAt: Date | null } | null;
  /** The agency is in `v_suppression_effective` for this program (9.9). */
  accountSuppressed: boolean;
  now: Date;
  params?: ApproachableParams;
};

export const NOT_APPROACHABLE_REASONS = [
  "not_champion_or_decision_maker",
  "email_opted_out",
  "employment_ended",
  "not_verified_recently",
  "account_suppressed",
] as const;
export type NotApproachableReason = (typeof NOT_APPROACHABLE_REASONS)[number];

export type ApproachableResult = {
  approachable: boolean;
  reasons: NotApproachableReason[];
  /** First valid, unsuppressed address; null when there is none (not needed to be approachable). */
  email: string | null;
};

export function checkApproachable(input: ApproachableInput): ApproachableResult {
  const params = input.params ?? DEFAULT_APPROACHABLE_PARAMS;
  const reasons: NotApproachableReason[] = [];

  if (input.contactStatus !== "champion" && input.contactStatus !== "decision_maker") reasons.push("not_champion_or_decision_maker");

  const usable = input.emails.find((e) => e.status === "valid" && !e.suppressed);
  if (input.emails.some((e) => e.suppressed)) reasons.push("email_opted_out");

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

export type JobRow = { id: string; personId: string; accountId: string; startDate: string | null; endDate: string | null };

/**
 * The contact's current job, as `lead_gate` reads it: the champion's own employment row when it has one, else the
 * person's job at the agency, ongoing first (end date empty), then the latest start. Dates are `YYYY-MM-DD`.
 */
export function currentJob<J extends JobRow>(jobs: readonly J[], champion: { employmentId: string | null; personId: string; accountId: string }): J | null {
  if (champion.employmentId !== null) return jobs.find((j) => j.id === champion.employmentId) ?? null;
  const mine = jobs.filter((j) => j.personId === champion.personId && j.accountId === champion.accountId);
  const cmpNullsFirst = (a: string | null, b: string | null) => (a === b ? 0 : a === null ? -1 : b === null ? 1 : a < b ? -1 : 1);
  const cmpDescNullsLast = (a: string | null, b: string | null) => (a === b ? 0 : a === null ? 1 : b === null ? -1 : a > b ? -1 : 1);
  return [...mine].sort((a, b) => cmpNullsFirst(a.endDate, b.endDate) || cmpDescNullsLast(a.startDate, b.startDate))[0] ?? null;
}
