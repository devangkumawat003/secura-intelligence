// Public entry of the briefs module. Other modules and routes import only this.
export * from "./rules/vocab";
export {
  briefReadiness,
  type ReadinessInput,
  type ReadinessProblem,
  type ReadinessResult,
} from "./rules/readiness";
export {
  canChangeStatus,
  canSetOutcome,
  outcomeFromActivity,
  BRIEF_ACTORS,
  OUTCOME_ACTIVITIES,
  type BriefActor,
  type OutcomeActivity,
  type RuleDecision,
} from "./rules/outcome";
export { accountBrief, validateBrief, type AccountBriefView, type BriefBullet, type BriefFact } from "./rules/account-brief";
export { guessPathType, prefillBrief, renderBriefMarkdown, type Prefill, type PrefillFact, type PrefillInput } from "./rules/prefill";
export type * from "./server/types";
