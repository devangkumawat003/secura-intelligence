/**
 * Closed vocabularies owned by the extraction module (FR-AIC-3, FR-AIC-9,
 * FR-SIG-8). The database CHECK lists (S-8, S-9) must match these exactly.
 */

/** One prompt per AI step, each versioned (FR-AIC-9). */
export const AI_STEPS = ["names", "claims", "copies", "kundali"] as const;
export type AiStep = (typeof AI_STEPS)[number];

/** Reason code a person gives when rejecting an AI proposal (FR-SIG-8). */
export const REJECTION_REASONS = [
  "wrong_entity",
  "not_in_text",
  "overstated",
  "outdated",
  "irrelevant",
  "duplicate",
] as const;
export type RejectionReason = (typeof REJECTION_REASONS)[number];

/** How a row was written; rows differ only in this and the AI run reference (FR-AIC-3). */
export const CAPTURED_VIA = ["manual", "ai_extract"] as const;
export type CapturedVia = (typeof CAPTURED_VIA)[number];

export type PromptVersion = { step: AiStep; version: number };

/** `claims` + 1 → `claims-v1` (FR-AIC-9). Versions are positive integers. */
export function promptVersionLabel(step: AiStep, version: number): string {
  if (!Number.isSafeInteger(version) || version < 1) {
    throw new RangeError(`Prompt version must be a positive integer, got ${version}`);
  }
  return `${step}-v${version}`;
}

const LABEL = new RegExp(`^(${AI_STEPS.join("|")})-v([1-9]\\d*)$`);

/** `claims-v3` → { step: 'claims', version: 3 }; anything else → null. */
export function parsePromptVersion(label: string): PromptVersion | null {
  const m = LABEL.exec(label);
  const step = AI_STEPS.find((s) => s === m?.[1]);
  const version = Number(m?.[2]);
  if (!step || !Number.isSafeInteger(version)) return null;
  return { step, version };
}
