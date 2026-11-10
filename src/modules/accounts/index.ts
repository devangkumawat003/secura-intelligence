// Client-safe public entry of the accounts module: rules, vocab, types.
// Server-only queries and page panels live in ./server.ts (`@/modules/accounts/server`).
export {
  suggestScuba,
  scubaTotal,
  tierFor,
  effectiveScuba,
  knownDate,
  withinMonths,
  SCUBA_PARTS,
  DEFAULT_SCUBA_PARAMS,
  DEFAULT_TIER_CUTOFFS,
  scubaBreakdownSchema,
  scubaManualSchema,
  scubaParamsSchema,
  tierCutoffsSchema,
  type EffectiveScubaPart,
  type FactDates,
  type ScubaBreakdown,
  type ScubaInput,
  type ScubaManual,
  type ScubaManualPart,
  type ScubaParams,
  type ScubaPart,
  type ScubaPartResult,
  type ScubaTier,
  type ScubaValue,
  type TierCutoffs,
} from "./rules/scuba";
export {
  AGENCY_TYPES,
  suggestAgencyType,
  suggestAgencyTypes,
  type AgencyType,
  type AgencyTypeSuggestion,
} from "./rules/agency-type";
export { canWriteField, pickSurvivor, type FieldCandidate } from "./rules/survivorship";
export {
  checkSuppression,
  defaultExpiry,
  emailHash,
  isRowActive,
  reasonExpires,
  DEFAULT_SUPPRESSION_PARAMS,
  SUPPRESSION_REASONS,
  type SuppressionCheck,
  type SuppressionReason,
  type SuppressionRow,
} from "./rules/suppression";
export { dockStanding } from "./server/dock-standing";
export {
  findDisagreements,
  type Disagreement,
  type DisagreementFact,
  type DisagreementInput,
  type DisagreementProof,
  type DisagreementSide,
} from "./rules/disagreements";
export type * from "./server/types";
export { ACCOUNT_KINDS, ACCOUNT_SORTS } from "./server/types";
export { AGENCY_TYPE_LABELS } from "./ui/labels";
export {
  ANSWER_ORIGINS,
  REJECT_REASONS,
  REVIEW_QUESTIONS,
  VERIFIER_VERDICTS,
  answerScalar,
  canonicalField,
  draftFromGroup,
  groupAnswers,
  readAnswerDate,
  type AnswerGroup,
  type AnswerOrigin,
  type FactDraft,
  type RejectReason,
  type ReviewAnswer,
  type ReviewQuestion,
  type VerifierVerdict,
} from "./rules/answers";
export { RESEARCH_STATUSES } from "./server/types";
export { ResearchStatusChip } from "./ui/research-status-chip";
