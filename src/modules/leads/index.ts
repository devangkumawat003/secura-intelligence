// Public entry of the leads module. Other modules and routes import only this.
export * from "./rules/vocab";
export {
  checkApproachable,
  currentJob,
  DEFAULT_APPROACHABLE_PARAMS,
  NOT_APPROACHABLE_REASONS,
  type ApproachableInput,
  type ApproachableParams,
  type ApproachableResult,
  type JobRow,
  type NotApproachableReason,
} from "./rules/approachable";
export {
  leadCandidate,
  isDockVendor,
  dockLiveProblem,
  dockProofDate,
  DEFAULT_LEAD_PARAMS,
  type DockClaimInput,
  type DockLiveProblem,
  type LeadCandidateInput,
  type LeadCandidateResult,
  type LeadChampionInput,
  type LeadMissingPart,
  type LeadParams,
} from "./rules/qualification";
export {
  ACTIVITY_STATUS,
  canAdvance,
  disqualify,
  isOpenLead,
  isTerminal,
  progressFromActivity,
  type DisqualifyInput,
  type DisqualifyResult,
  type TransitionResult,
} from "./rules/progress";
export type * from "./server/types";
export { BOARD_COLUMNS, LEAD_STATES, NOT_LISTED_MISSING, boardColumn, countOneStepParts, leadState, type BoardColumnKey, type BoardInput, type LeadState, type OneStepParts } from "./rules/board-column";
