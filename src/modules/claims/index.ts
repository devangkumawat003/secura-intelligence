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
  stageCapForWords,
  trialPhrases,
  DEFAULT_FUTURE_INTENT_PHRASES,
  DEFAULT_TRIAL_PHRASES,
  TRIAL_FALSE_FRIENDS,
  STAGE_GUIDE,
  type CurrentStage,
  type StageCap,
  type StageClaimInput,
  type StageScope,
} from "./rules/stage";
export { stageScopeFromWords, dockWordsIn, STAGE_SCOPE_WORDS } from "./rules/stage-scope";
export { dockModelOf, dockSummary, docksText, isNamedSite, type DockFactInput, type DockSite, type DockSummary } from "./rules/dock-summary";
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
export {
  DEFAULT_DOCK_MAKER_PARAMS,
  DOCK_VENDOR_UNKNOWN,
  KNOWN_DOCK_VENDORS,
  dockMakerMentions,
  dockMakerSentence,
  isUnknownDockVendor,
  vendorMentions,
  wordsNameMakersDock,
  type DockMakerContext,
  type DockMakerParams,
  type TextSpan,
  type VendorMention,
} from "./rules/dock-vendor";
export {
  BOILERPLATE_QUOTE_MESSAGE,
  BOILERPLATE_QUOTE_WORDS,
  DEFAULT_BOILERPLATE_PATTERNS,
  DEFAULT_PROOF_QUOTE_PARAMS,
  boilerplateMatch,
  isBoilerplateQuote,
  parseProofQuoteParams,
  proofQuoteParamsSchema,
  type ProofQuoteParams,
} from "./rules/proof-quote";
export { factSentence, plainDate, proofExplanation, type FactSentenceInput, type ProofCounts } from "./rules/fact-words";
export { factWhen, type FactWhenInput } from "./rules/fact-when";
