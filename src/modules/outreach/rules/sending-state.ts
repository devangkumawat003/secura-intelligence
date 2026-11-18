/**
 * Sending state of a campaign contact (S-local-39): computed, never stored.
 * SQL twin: public.outreach_sending_state(), and for saved campaign contacts
 * v_campaign_contact.sending_state (S-local-43). Order matters: an
 * opted-out contact is never Ready (9.9, NFR-5); then a valid work email;
 * then GDPR; then (saved campaign contacts only) a person must approve the
 * Opening line and Why now (V7-10: AI drafts are never used unapproved).
 */
export const SENDING_STATES = ["opted_out", "needs_email", "eu_blocked", "needs_approval", "ready"] as const;
export type SendingState = (typeof SENDING_STATES)[number];

export type SendingInput = {
  optedOut: boolean;
  hasValidEmail: boolean;
  euEea: boolean;
  gdprSignedOff: boolean;
  /** Saved campaign contacts only: Opening line and Why now approved by a person. Undefined = not checked (audience preview). */
  personalApproved?: boolean;
};

export function sendingState(i: SendingInput): SendingState {
  if (i.optedOut) return "opted_out";
  if (!i.hasValidEmail) return "needs_email";
  if (i.euEea && !i.gdprSignedOff) return "eu_blocked";
  if (i.personalApproved === false) return "needs_approval";
  return "ready";
}

/** Screen words (V7_CampaignStep1: "Skipped: needs an email"). */
export const SENDING_WORD: Record<SendingState, string> = {
  opted_out: "Skipped: opted out",
  needs_email: "Skipped: needs an email",
  eu_blocked: "Blocked until GDPR sign-off",
  needs_approval: "Pending approval",
  ready: "Ready",
};

export function isSendingState(v: unknown): v is SendingState {
  return typeof v === "string" && (SENDING_STATES as readonly string[]).includes(v);
}
