// Public entry of the claims module. Other modules and routes import only this.
export * from "./rules/vocab";
export {
  computeConfidence,
  effectiveConfidence,
  DEFAULT_CONFIDENCE_PARAMS,
  type ConfidenceParams,
  type ConfidenceResult,
  type EvidenceInput,
} from "./rules/confidence";
export {
  currentStage,
  dockStage,
  LIVE_STAGES,
  futureIntentPhrases,
  stageWordingViolation,
  stageForWords,
  DEFAULT_FUTURE_INTENT_PHRASES,
  STAGE_GUIDE,
  type CurrentStage,
  type StageClaimInput,
  type StageScope,
} from "./rules/stage";
export { stageScopeFromWords, dockWordsIn, STAGE_SCOPE_WORDS } from "./rules/stage-scope";
export { claimKey, isStaleStage, staleAfter, DEFAULT_FRESHNESS_PARAMS } from "./rules/claim-key";
export {
  CLAIM_TYPE_SPECS,
  HAND_CLAIM_TYPES,
  CLAIM_VALUE_SCHEMAS,
  validateClaimDraft,
  type ClaimDraft,
  type ClaimDraftProblem,
  type ClaimTypeSpec,
  type ClaimValue,
  type ValidatedClaimDraft,
} from "./rules/claim-types";
export { DOCK_VENDOR_UNKNOWN, KNOWN_DOCK_VENDORS, isUnknownDockVendor, vendorMentions, type VendorMention } from "./rules/dock-vendor";
export { factSentence, plainDate, proofExplanation, type FactSentenceInput, type ProofCounts } from "./rules/fact-words";
export { factWhen, type FactWhenInput } from "./rules/fact-when";
