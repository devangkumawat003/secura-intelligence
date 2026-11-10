import type { BriefStatus, OutcomeStage } from "./vocab";
import { OUTCOME_STAGES } from "./vocab";

/**
 * FR-BRIEF-6, G.2 `brief`, G.4 `record_outcome()` / `set_brief_ready()`:
 * - `outcome_stage` is set only from activity, counts genuine replies only,
 *   and never moves backwards (none < sent < replied < meeting < lead).
 * - `status` is set by people. A webhook never changes it. Draft → Ready
 *   needs a approver or admin (4.1) and a passing readiness check; Ready → Draft
 *   by a approver or admin; any member may archive; Archived is terminal.
 * Mirrored in SQL by record_outcome() and set_brief_ready() (parity-tested).
 */

export type RuleDecision = { allowed: boolean; reason?: string };

const rank = (stage: OutcomeStage) => OUTCOME_STAGES.indexOf(stage);

export function canSetOutcome(from: OutcomeStage, to: OutcomeStage): RuleDecision {
  if (from === to) return { allowed: false, reason: "no_change" };
  if (rank(to) < rank(from)) return { allowed: false, reason: "Outcome never moves backwards." };
  return { allowed: true };
}

export const OUTCOME_ACTIVITIES = ["sent", "genuine_reply", "non_genuine_reply", "meeting_held"] as const;
export type OutcomeActivity = (typeof OUTCOME_ACTIVITIES)[number];

/** Stage an activity points at; null when it counts for nothing (out-of-office, bounce, unsubscribe). */
const ACTIVITY_STAGE: Record<OutcomeActivity, OutcomeStage | null> = {
  sent: "sent",
  genuine_reply: "replied",
  non_genuine_reply: null,
  meeting_held: "meeting",
};

/** Next outcome stage after an activity: forward only, never backwards. */
export function outcomeFromActivity(current: OutcomeStage, activity: OutcomeActivity): OutcomeStage {
  const target = ACTIVITY_STAGE[activity];
  if (target === null) return current;
  return canSetOutcome(current, target).allowed ? target : current;
}

export const BRIEF_ACTORS = ["member", "approver", "admin", "webhook"] as const;
export type BriefActor = (typeof BRIEF_ACTORS)[number];

const isApproverOrAdmin = (actor: BriefActor) => actor === "approver" || actor === "admin";

export function canChangeStatus(input: {
  from: BriefStatus;
  to: BriefStatus;
  actor: BriefActor;
  /** Result of briefReadiness(); only consulted for Draft → Ready. */
  readinessOk: boolean;
}): RuleDecision {
  const { from, to, actor, readinessOk } = input;

  if (actor === "webhook") return { allowed: false, reason: "A webhook never changes brief status (FR-BRIEF-6)." };
  if (from === to) return { allowed: false, reason: "no_change" };
  if (from === "archived") return { allowed: false, reason: "Archived is final." };

  switch (to) {
    case "archived":
      return { allowed: true };
    case "ready":
      if (!isApproverOrAdmin(actor)) return { allowed: false, reason: "Only a approver or admin marks a brief Ready (4.1)." };
      if (!readinessOk) return { allowed: false, reason: "The brief is not ready: fix the readiness problems first." };
      return { allowed: true };
    case "draft":
      if (!isApproverOrAdmin(actor)) return { allowed: false, reason: "Only a approver or admin moves a Ready brief back to Draft." };
      return { allowed: true };
  }
}
