import type { LeadMissingPart } from "@/modules/leads";
import { V7_DASHBOARD_WORDS as W } from "@/shared/ui/words";

/**
 * V7-9 Dashboard sentences (board V7_Dashboard): the headline under the page
 * title and the "One step from qualified" note. Pure; every number comes from
 * reviewed data the caller passes in (Pending review never counts).
 */

const SMALL = ["zero", "one", "two", "three", "four", "five", "six", "seven", "eight", "nine", "ten"];

/** 0–10 in words ("four"), larger numbers as digits ("1,151"). */
export function spell(n: number): string {
  return SMALL[n] ?? n.toLocaleString("en-GB");
}
const cap = (s: string) => (s ? s[0]!.toUpperCase() + s.slice(1) : s); // s is non-empty here

/** How many one-step-away accounts miss each part (each misses exactly one). */
export type OneStepParts = Partial<Record<LeadMissingPart, number>>;

function onlyPart(parts: OneStepParts, total: number): LeadMissingPart | null {
  const keys = (Object.keys(parts) as LeadMissingPart[]).filter((k) => (parts[k] ?? 0) > 0);
  return keys.length === 1 && parts[keys[0]!] === total ? keys[0]! : null; // keys has one element here
}

/** "No MQL yet. Four accounts miss only a champion, and two signals need action this week." */
export function dashboardHeadline(input: { mql: number; oneStep: number; parts: OneStepParts; prioritySignals: number }): string {
  const { mql, oneStep, parts, prioritySignals } = input;
  const first = mql === 0 ? "No MQL yet." : `${cap(spell(mql))} ${mql === 1 ? "MQL" : "MQLs"} ready to hand to sales.`;
  const clauses: string[] = [];
  if (oneStep > 0) {
    const only = onlyPart(parts, oneStep);
    const who = `${spell(oneStep)} ${oneStep === 1 ? "account" : "accounts"}`;
    clauses.push(only ? `${who} ${oneStep === 1 ? "misses" : "miss"} only ${W.part[only]}` : `${who} ${oneStep === 1 ? "is" : "are"} one step from qualified`);
  }
  if (prioritySignals > 0) clauses.push(`${spell(prioritySignals)} ${prioritySignals === 1 ? "signal needs" : "signals need"} action this week`);
  if (clauses.length === 0) return first;
  return `${first} ${cap(clauses.join(", and "))}.`;
}

/** The note under "One step from qualified": "All four miss only a champion". */
export function oneStepNote(parts: OneStepParts, total: number): string {
  if (total === 0) return W.noOneStep;
  const only = onlyPart(parts, total);
  if (only) return total === 1 ? `It misses only ${W.part[only]}` : `All ${spell(total)} miss only ${W.part[only]}`;
  return (Object.keys(parts) as LeadMissingPart[])
    .filter((k) => (parts[k] ?? 0) > 0)
    .map((k) => `${parts[k]} only ${W.part[k]}`)
    .join(", ");
}

/** "4,336 AI suggestions and 1,151 names to match." — non-zero parts only. */
export function waitingLine(c: { suggestions: number; names: number; errors: number; cameBack: number }): string {
  const parts = (
    [
      [c.suggestions, W.waiting.suggestions],
      [c.names, W.waiting.names],
      [c.errors, W.waiting.errors],
      [c.cameBack, W.waiting.cameBack],
    ] as const
  )
    .filter(([n]) => n > 0)
    .map(([n, w]) => `${n.toLocaleString("en-GB")} ${w(n)}`);
  if (parts.length === 0) return W.nothingWaiting;
  const last = parts.pop() as string; // parts had at least one element
  return `${parts.length ? `${parts.join(", ")} and ` : ""}${last}.`;
}
