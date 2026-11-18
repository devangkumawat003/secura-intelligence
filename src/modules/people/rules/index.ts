// Client-safe rules of the people module (re-exported by `@/modules/people`).
export {
  SENIORITY_LEVELS,
  LEVEL_SOURCES,
  isSeniorityLevel,
  isLevelSource,
  normaliseTitle,
  levelFromLadder,
  levelFromTitle,
  deriveLevel,
  type SeniorityLevel,
  type LevelSource,
  type LadderStepInput,
  type LadderMatch,
  type TitleMatch,
  type DerivedLevel,
} from "./level";
export {
  LADDER_STATUSES,
  pickLadder,
  splitList,
  ladderStepSchema,
  ladderDraftSchema,
  type LadderStatus,
  type LadderStepDraft,
  type LadderDraft,
} from "./ladder";
export { jobCheckDate, jobCheckCounts, type JobCheckInput } from "./job-check";
