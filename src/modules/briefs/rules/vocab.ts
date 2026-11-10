/**
 * Closed vocabularies owned by the briefs module (PRD 9.10, FR-BRIEF-1/6,
 * G.2 `brief`). The database CHECK lists must match these exactly.
 */

/** `brief.status`, set by people only (FR-BRIEF-6). */
export const BRIEF_STATUSES = ["draft", "ready", "archived"] as const;
export type BriefStatus = (typeof BRIEF_STATUSES)[number];

/**
 * `brief.outcome_stage`, set only from activity, forward only (FR-BRIEF-6).
 * Listed in order. `lead` is pending rename under S-local-2 (it clashes with
 * the v0.3 lead definition, 9.12); see docs/schema-changes.md.
 */
export const OUTCOME_STAGES = ["none", "sent", "replied", "meeting", "lead"] as const;
export type OutcomeStage = (typeof OUTCOME_STAGES)[number];

/** `brief.path_type`: the path in (9.10 question 5). */
export const PATH_TYPES = ["warm_intro", "shared_event", "partner", "cold"] as const;
export type PathType = (typeof PATH_TYPES)[number];

/** The five brief questions (9.10), in order, keyed by their `brief` column. */
export const BRIEF_QUESTIONS = [
  { key: "q1_account_why", label: "Who is the account, and why them?" },
  { key: "q2_trigger", label: "What is the trigger, and what does it mean (stage and timing)?" },
  { key: "q3_champion", label: "Who is the champion (role, kundali)?" },
  { key: "q4_angle", label: "What is the angle, tied to something they said or did?" },
  { key: "q5_path_in", label: "What is the path in: warm intro, shared event, partner or cold?" },
] as const;
export type BriefQuestionKey = (typeof BRIEF_QUESTIONS)[number]["key"];
