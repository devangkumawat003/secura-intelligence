import { createHash } from "node:crypto";
import { addDays } from "@/shared/time";

/**
 * Rule 9.9 + FR-ACCT-4 + G.2: who must never be cold-emailed.
 * `v_suppression_effective` = unexpired manual rows + every account with an
 * open Secura lead in the same program. Customer and open-deal rows need a
 * source and verified date and expire (90 days, PROPOSED) so they are
 * re-checked. Opt-outs keep a sha256 of the lower-cased email so they
 * survive GDPR erasure. `other_crm` (S-local-15): the organisation exists in
 * another CRM whose policy keeps it away from leads; CRM-sourced, expires too.
 */

export const SUPPRESSION_REASONS = ["customer", "open_deal", "do_not_contact", "opt_out", "other_crm"] as const;
export type SuppressionReason = (typeof SUPPRESSION_REASONS)[number];

export const DEFAULT_SUPPRESSION_PARAMS = { expiryDays: 90 };

export type SuppressionRow = {
  accountId: string | null;
  email: string | null;
  emailHash: string | null;
  reason: SuppressionReason;
  expiresAt: Date | null;
};

export function emailHash(email: string): string {
  return createHash("sha256").update(email.trim().toLowerCase()).digest("hex");
}

/** Reasons that must expire and be re-verified. */
export const reasonExpires = (reason: SuppressionReason) => reason === "customer" || reason === "open_deal" || reason === "other_crm";

export function defaultExpiry(reason: SuppressionReason, verifiedAt: Date, days = DEFAULT_SUPPRESSION_PARAMS.expiryDays) {
  return reasonExpires(reason) ? addDays(verifiedAt, days) : null;
}

export function isRowActive(row: SuppressionRow, now: Date): boolean {
  return row.expiresAt === null || row.expiresAt.getTime() > now.getTime();
}

export type SuppressionCheck = {
  suppressed: boolean;
  reasons: Array<SuppressionReason | "open_lead">;
};

/** Is this agency or email blocked from a Ready brief right now? */
export function checkSuppression(input: {
  accountId: string;
  email: string | null;
  rows: readonly SuppressionRow[];
  /** Accounts with an open Secura lead in the same program. */
  openLeadAccountIds: ReadonlySet<string>;
  /** The brief's own lead does not suppress itself. */
  ownLeadAccountId?: string;
  now: Date;
}): SuppressionCheck {
  const reasons = new Set<SuppressionCheck["reasons"][number]>();
  const hash = input.email ? emailHash(input.email) : null;
  const email = input.email?.trim().toLowerCase() ?? null;

  for (const row of input.rows) {
    if (!isRowActive(row, input.now)) continue;
    const accountHit = row.accountId !== null && row.accountId === input.accountId;
    const emailHit =
      (email !== null && row.email !== null && row.email.trim().toLowerCase() === email) ||
      (hash !== null && row.emailHash === hash);
    if (accountHit || emailHit) reasons.add(row.reason);
  }

  if (input.openLeadAccountIds.has(input.accountId) && input.ownLeadAccountId !== input.accountId) {
    reasons.add("open_lead");
  }

  return { suppressed: reasons.size > 0, reasons: [...reasons] };
}
