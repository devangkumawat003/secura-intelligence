import type { LeadMissingPart } from "@/modules/leads";
import { V7_DASHBOARD_WORDS as W } from "@/shared/ui/words";

/**
 * V7-9 Dashboard sentences (board V7_Dashboard): the "1 criterion missing" note. Pure; every number comes from
 * reviewed data the caller passes in (Pending review never counts).
 */

const SMALL = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"];

/** 0–10 in words ("four"), larger numbers as digits ("1,151"). */
export function spell(n: number): string {
  return SMALL[n] ?? n.toLocaleString("en-GB");
}

/** How many one-step-away accounts miss each part (each misses exactly one). */
export type OneStepParts = Partial<Record<LeadMissingPart, number>>;

function onlyPart(parts: OneStepParts, total: number): LeadMissingPart | null {
  const keys = (Object.keys(parts) as LeadMissingPart[]).filter((k) => (parts[k] ?? 0) > 0);
  return keys.length === 1 && parts[keys[0]!] === total ? keys[0]! : null; // keys has one element here
}

/** The note under "1 criterion missing": "All four miss only a champion". */
export function oneStepNote(parts: OneStepParts, total: number): string {
  if (total === 0) return W.noOneStep;
  const only = onlyPart(parts, total);
  if (only) return total === 1 ? `It misses only ${W.part[only]}` : `All ${spell(total)} miss only ${W.part[only]}`;
  return (Object.keys(parts) as LeadMissingPart[])
    .filter((k) => (parts[k] ?? 0) > 0)
    .map((k) => `${parts[k]} only ${W.part[k]}`)
    .join(", ");
}

