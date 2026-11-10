import { BRIEF_QUESTIONS, type BriefQuestionKey } from "./vocab";

/**
 * Brief readiness: rules 9.10 and 9.9, FR-BRIEF-1/2, FR-CHAMP-6, G.4.
 * A brief can be Ready only when:
 * - all five answers are non-blank (9.10, FR-BRIEF-1; DB CHECK on `brief`);
 * - it has an owner, a next action and a due date (FR-BRIEF-2);
 * - neither the agency nor the email is suppressed (9.9; `v_suppression_effective`);
 * - the champion's employment was verified within the threshold (FR-CHAMP-6).
 * Inputs are plain values: suppression and still-in-role are computed
 * elsewhere (accounts, champions) and passed in.
 * Mirrored in SQL by the `brief` CHECK and set_brief_ready() (parity-tested).
 */

export type ReadinessInput = {
  answers: Record<BriefQuestionKey, string | null>;
  ownerUserId: string | null;
  nextAction: string | null;
  dueDate: Date | null;
  suppression: { suppressed: boolean; reasons: string[] };
  stillInRole: { ok: true } | { ok: false; code: string; message: string };
};

export type ReadinessProblem = { code: string; message: string };
export type ReadinessResult = { ready: boolean; problems: ReadinessProblem[] };

const isBlank = (value: string | null) => value === null || value.trim() === "";

export function briefReadiness(input: ReadinessInput): ReadinessResult {
  const problems: ReadinessProblem[] = [];

  for (const q of BRIEF_QUESTIONS) {
    if (isBlank(input.answers[q.key])) {
      problems.push({ code: `blank_answer:${q.key}`, message: `Answer "${q.label}"` });
    }
  }
  if (isBlank(input.ownerUserId)) problems.push({ code: "missing_owner", message: "Assign an owner." });
  if (isBlank(input.nextAction)) problems.push({ code: "missing_next_action", message: "Add a next action." });
  if (input.dueDate === null) problems.push({ code: "missing_due_date", message: "Set a due date." });

  if (input.suppression.suppressed) {
    const reasons = input.suppression.reasons.length > 0 ? input.suppression.reasons.join(", ") : "unspecified";
    problems.push({ code: "suppressed", message: `Suppressed: ${reasons}.` });
  }
  if (!input.stillInRole.ok) {
    problems.push({ code: "champion_not_verified", message: input.stillInRole.message });
  }

  return { ready: problems.length === 0, problems };
}
