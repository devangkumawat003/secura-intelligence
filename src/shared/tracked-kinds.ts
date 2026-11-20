/**
 * Account kinds we track with a profile (score, tier, radar watches, Auto-accept, contact status, lead gate):
 * agencies, parent bodies and, since S-local-102 (owner decision 27, 19 Nov 2026), private security companies
 * (`enterprise`). Must match the kinds `set_dfr_profile` accepts. Partners (vendor, si, dsp, other) are never tracked.
 */
export const TRACKED_ACCOUNT_KINDS = ["agency", "parent_body", "enterprise"] as const;
export type TrackedAccountKind = (typeof TRACKED_ACCOUNT_KINDS)[number];
export const isTrackedAccountKind = (k: string | null | undefined): k is TrackedAccountKind =>
  !!k && (TRACKED_ACCOUNT_KINDS as readonly string[]).includes(k);
